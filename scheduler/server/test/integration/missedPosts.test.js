
import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';

import { openDb } from '../../src/db/index.js';
import { platformsRouter } from '../../src/routes/platforms.js';
import { clock } from '../../src/services/clock.js';
import {
  setCalendarClient,
  syncPlatform,
} from '../../src/services/sync.js';

// TC-119: Handle posts missed while a platform was disabled.
test('TC-119: Resolve missed posts after disabling a platform', async () => {
  setCalendarClient(null);

  const db = await openDb(':memory:');
  let server;

  try {
    // Move the test clock to a future January.
    const year = new Date().getUTCFullYear() + 2;
    const month = `${year}-01`;

    clock.set(`${month}-01T12:00:00Z`);

    const platform = await db.run(`
      INSERT INTO platform (key, name, usesColors)
      VALUES (?, ?, 0)
    `, ['missed-test', 'Missed Test']);

    const platformId = platform.lastInsertRowid;

    const type = await db.run(`
      INSERT INTO postType
        (platformId, name, sortOrder, inRotation)
      VALUES (?, ?, 1, 1)
    `, [platformId, 'Newsletter']);

    // Schedule posts every Monday.
    await db.run(`
      INSERT INTO scheduleRule
        (platformId, byDay, time, startDate)
      VALUES (?, 'MO', '13:00', ?)
    `, [platformId, `${month}-01`]);

    // Create three library posts.
    for (let i = 1; i <= 3; i++) {
      await db.run(`
        INSERT INTO post
          (platformId, caption, kind, postTypeId)
        VALUES (?, ?, 'library', ?)
      `, [
        platformId,
        `Missed post ${i}`,
        type.lastInsertRowid,
      ]);
    }

    await syncPlatform(db, platformId, {
      months: [month],
    });

    const scheduled = await db.all(`
      SELECT post.id, slot.date, slot.scheduledAt
      FROM post
      JOIN slot ON slot.postId = post.id
      WHERE post.platformId = ?
      ORDER BY slot.scheduledAt
    `, [platformId]);

    assert.equal(scheduled.length, 3);

    // Start isolated API server.
    const app = express();
    app.use(express.json());

    app.use((req, res, next) => {
      req.user = {
        role: 'superAdmin',
        active: 1,
      };
      next();
    });

    app.use('/api/platforms', platformsRouter(db));

    server = await new Promise(resolve => {
      const instance = app.listen(
        0,
        '127.0.0.1',
        () => resolve(instance)
      );
    });

    const baseUrl =
      `http://127.0.0.1:${server.address().port}`;

    async function request(path, method = 'GET', body) {
      const response = await fetch(`${baseUrl}${path}`, {
        method,
        ...(body === undefined ? {} : {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }),
      });

      return {
        status: response.status,
        data: response.status === 204
          ? null
          : await response.json(),
      };
    }

    // 1. Disable the platform.
    const disabled = await request(
      `/api/platforms/${platformId}`,
      'PATCH',
      { enabled: false }
    );

    assert.equal(disabled.status, 200);
    assert.equal(disabled.data.enabled, false);

    // Verify publishing times are cleared.
    for (const original of scheduled) {
      const post = await db.get(
        'SELECT * FROM post WHERE id = ?',
        [original.id]
      );

      assert.equal(post.scheduledAt, null);
      assert.equal(post.status, 'queued');
    }

    // 2. Advance the clock beyond all three posting times.
    const lastSlot = scheduled.at(-1);

    clock.set(
      new Date(
        Date.parse(lastSlot.scheduledAt) + 60_000
      ).toISOString()
    );

    // 3. Enable the platform again.
    const enabled = await request(
      `/api/platforms/${platformId}`,
      'PATCH',
      { enabled: true }
    );

    assert.equal(enabled.status, 200);
    assert.equal(enabled.data.enabled, true);

    // 4. Verify all missed library posts are rescheduled.
    const assignedSlots = new Set();

    for (const original of scheduled) {
      const post = await db.get(
        'SELECT * FROM post WHERE id = ?',
        [original.id]
      );

      const newSlot = await db.get(
        'SELECT * FROM slot WHERE postId = ?',
        [original.id]
      );

      assert.equal(post.kind, 'library');
      assert.equal(post.status, 'queued');

      assert.ok(newSlot);
      assert.ok(
        newSlot.scheduledAt > clock.now().toISOString()
      );

      assert.ok(newSlot.date > original.date);

      assert.equal(
        post.scheduledAt,
        newSlot.scheduledAt
      );

      assignedSlots.add(newSlot.id);
    }

    // Each post must have its own future slot.
    assert.equal(assignedSlots.size, 3);

  } finally {
    clock.reset();

    if (server) {
      await new Promise((resolve, reject) => {
        server.close(error =>
          error ? reject(error) : resolve()
        );
      });
    }

    await db.close();
  }
});
