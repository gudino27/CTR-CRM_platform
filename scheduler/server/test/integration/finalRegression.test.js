import test from 'node:test';
import assert from 'node:assert/strict';

import { openDb } from '../../src/db/index.js';
import { seed } from '../../src/db/seed.js';
import { config } from '../../src/config.js';
import { googleSignIn, setGoogleVerifier } from '../../src/services/auth.js';
import { can, PERMISSIONS, permissionsFor } from '../../src/services/permissions.js';
import { monthBlueprint } from '../../src/services/projection.js';
import { setCalendarClient } from '../../src/services/sync.js';
import { dispatchDue, testEndpointUrl, webhookUrlFor } from '../../src/services/dispatch.js';
import { notifyUnconfirmed } from '../../src/services/notifications.js';
import { confirmWaitMinutes } from '../../src/settings.js';
import { clock } from '../../src/services/clock.js';
import { archivePosts, unarchivePosts, listArchive, deleteArchivedPosts } from '../../src/services/archive.js';

const timeZone = 'America/New_York';

// TC-129A: Google sign-in policy, using a simulated token verifier.
test('TC-129A: Enforce verified Workspace accounts and the active user list', async () => {
  const db = await openDb(':memory:');
  const previous = { ...config.googleSignIn };
  try {
    Object.assign(config.googleSignIn, { clientId: 'test-client', domain: 'example.invalid' });
    const user = await db.run(`INSERT INTO appUser (email, name, role, active)
      VALUES (?, ?, 'manager', 1)`, ['staff@example.invalid', 'Test Staff']);
    const valid = { email: 'STAFF@example.invalid', email_verified: true, hd: 'example.invalid' };
    setGoogleVerifier(async (token, audience) => {
      assert.equal(audience, 'test-client');
      switch (token) {
        case 'valid': return valid;
        case 'unverified': return { ...valid, email_verified: false };
        case 'wrong-domain': return { ...valid, hd: 'other.invalid' };
        case 'unknown': return { ...valid, email: 'unknown@example.invalid' };
        default: throw new Error('Invalid token');
      }
    });
    assert.equal((await googleSignIn(db, 'valid', 'valid-ip')).id, user.lastInsertRowid);
    for (const [token, status] of [['invalid', 401], ['unverified', 403], ['wrong-domain', 403], ['unknown', 403]]) {
      await assert.rejects(() => googleSignIn(db, token, token), error => error.status === status);
    }
    await db.run('UPDATE appUser SET active = 0 WHERE id = ?', [user.lastInsertRowid]);
    await assert.rejects(() => googleSignIn(db, 'valid', 'inactive-ip'), error => error.status === 403);
  } finally {
    setGoogleVerifier(null);
    Object.assign(config.googleSignIn, previous);
    await db.close();
  }
});

// TC-130A: Defaults for Manager and Team Member after migration 016.
test('TC-130A: Enforce current manager and team member permissions', async () => {
  const db = await openDb(':memory:');
  try {
    const manager = await permissionsFor(db, 'manager');
    for (const { key } of PERMISSIONS) {
      assert.equal(manager[key], key !== 'manageUsers', `Manager permission: ${key}`);
    }
    const employee = { role: 'employee', active: 1 };
    for (const key of ['deletePosts', 'manageUsers', 'editScheduledPosts', 'archivePosts']) {
      assert.equal(await can(db, employee, key), false, `Team member permission: ${key}`);
    }
    assert.equal(await can(db, employee, 'createPosts'), true);
  } finally {
    await db.close();
  }
});

// TC-131A: Seeded LinkedIn cadence and type order across a year boundary.
test('TC-131A: Preserve LinkedIn alternating weeks and newsletter rotation', async () => {
  const db = await openDb(':memory:');
  setCalendarClient(null);
  try {
    await seed(db);
    const platform = await db.get('SELECT * FROM platform WHERE "key" = ?', ['linkedin']);
    const rules = await db.all('SELECT * FROM scheduleRule WHERE platformId = ?', [platform.id]);
    const types = await db.all('SELECT * FROM postType WHERE platformId = ? AND inRotation = 1', [platform.id]);
    const slots = [
      ...monthBlueprint(platform, rules, types, 2026, 12, timeZone),
      ...monthBlueprint(platform, rules, types, 2027, 1, timeZone),
    ];
    assert.deepEqual(slots.filter(s => s.date >= '2026-12-27' && s.date <= '2027-01-09').map(s => s.date),
      ['2026-12-28', '2026-12-30', '2027-01-01', '2027-01-05', '2027-01-07']);
    assert.ok(slots.every(s => s.time === '12:00' && s.color === null));
    const names = new Map(types.map(t => [t.id, t.name]));
    const order = ['C2R Newsletter Article', 'About Us', 'C2R Newsletter Article', '3rd Party News'];
    const actual = slots.map(s => names.get(s.postTypeId));
    assert.ok(order.some((_, phase) => actual.every((name, i) => name === order[(phase + i) % order.length])),
      'The four-post type cycle must continue across months and alternating rules');
    // A restart must not add duplicate schedule rules.
    await seed(db);
    assert.equal((await db.all('SELECT id FROM scheduleRule WHERE platformId = ?', [platform.id])).length, rules.length);
  } finally {
    await db.close();
  }
});

// TC-132A: A fixed-date holiday on an ordinary posting day anchors the next color.
test('TC-132A: Holiday color carries forward without counting the displaced slot', () => {
  const platform = { usesColors: true };
  const rules = [{ id: 1, byDay: 'MO,FR', time: '13:00', startDate: '2026-01-01', intervalWeeks: 1 }];
  const types = [{ id: 1, sortOrder: 1 }, { id: 2, sortOrder: 2 }];
  const anchors = [{ date: '2026-01-05', time: '12:00', color: 'Blue', blocksDay: true }];
  const original = monthBlueprint(platform, rules, types, 2026, 1, timeZone);
  const january = monthBlueprint(platform, rules, types, 2026, 1, timeZone, anchors);
  const february = monthBlueprint(platform, rules, types, 2026, 2, timeZone, anchors);
  assert.equal(january[0].color, original[0].color);
  const later = [...january, ...february].filter(s => s.date > '2026-01-05');
  assert.ok(later.length > 2);
  assert.ok(later.every((s, i) => s.color === (i % 2 === 0 ? 'Purple' : 'Blue')));
});

// TC-133A: Simulated publishing confirmation, timeout and notification deduplication.
test('TC-133A: Track unconfirmed posts and resolve their alerts', async (t) => {
  const db = await openDb(':memory:');
  const previous = { testMode: config.testMode, dryRun: config.dryRun, testUrl: config.webhook.testUrl };
  const oldConfirm = process.env.N8N_CONFIRMS_POSTS;
  try {
    config.testMode = true;
    config.dryRun = false;
    config.webhook.testUrl = 'https://mock.invalid/publish';
    process.env.N8N_CONFIRMS_POSTS = 'true';
    const send = t.mock.method(globalThis, 'fetch', async (url) => {
      assert.equal(url, config.webhook.testUrl);
      return new Response('{}', { status: 200 });
    });
    const p = await db.run('INSERT INTO platform ("key", name) VALUES (?, ?)', ['regression-confirm', 'Regression']);
    const post = await db.run('INSERT INTO post (platformId, caption, scheduledAt) VALUES (?, ?, ?)',
      [p.lastInsertRowid, 'Confirmation regression', new Date(clock.now().getTime() - 60_000).toISOString()]);
    const id = post.lastInsertRowid;
    assert.equal(await dispatchDue(db), 1);
    assert.equal(send.mock.callCount(), 1);
    let row = await db.get('SELECT * FROM post WHERE id = ?', [id]);
    assert.equal(row.status, 'posted');
    assert.equal(row.confirmedAt, null);
    assert.equal(await notifyUnconfirmed(db), 0);
    const old = new Date(clock.now().getTime() - (confirmWaitMinutes + 1) * 60_000).toISOString();
    await db.run('UPDATE post SET sentAt = ? WHERE id = ?', [old, id]);
    assert.equal(await notifyUnconfirmed(db), 1);
    assert.equal(await notifyUnconfirmed(db), 0);
    assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM notification WHERE postId = ? AND kind = 'notConfirmed' AND resolvedAt IS NULL", [id])).n), 1);
    await db.run('UPDATE post SET confirmedAt = ? WHERE id = ?', [clock.now().toISOString(), id]);
    await notifyUnconfirmed(db);
    assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM notification WHERE postId = ? AND kind = 'notConfirmed' AND resolvedAt IS NULL", [id])).n), 0);
    assert.equal(await dispatchDue(db), 0);
    assert.equal(send.mock.callCount(), 1);
  } finally {
    config.testMode = previous.testMode;
    config.dryRun = previous.dryRun;
    config.webhook.testUrl = previous.testUrl;
    if (oldConfirm === undefined) delete process.env.N8N_CONFIRMS_POSTS;
    else process.env.N8N_CONFIRMS_POSTS = oldConfirm;
    await db.close();
  }
});

// TC-135A: Archive and restore published posts; guard permanent deletion.
test('TC-135A: Archive lifecycle preserves published data until confirmed deletion', async () => {
  const db = await openDb(':memory:');
  try {
    const platform = await db.run('INSERT INTO platform ("key", name) VALUES (?, ?)', ['regression-archive', 'Regression']);
    const posted = await db.run("INSERT INTO post (platformId, caption, status, sentAt) VALUES (?, ?, 'posted', ?)",
      [platform.lastInsertRowid, 'Published regression post', '2025-01-01T12:00:00.000Z']);
    const queued = await db.run('INSERT INTO post (platformId, caption) VALUES (?, ?)', [platform.lastInsertRowid, 'Queued post']);
    const id = posted.lastInsertRowid;
    await assert.rejects(() => archivePosts(db, [queued.lastInsertRowid]), error => error.status === 400);
    await assert.rejects(() => deleteArchivedPosts(db, [id], 'delete 1 post'), error => error.status === 400);
    assert.deepEqual((await archivePosts(db, [id])).archived, [id]);
    assert.deepEqual((await archivePosts(db, [id])).skipped, [id]);
    assert.deepEqual((await listArchive(db, { view: 'archived', olderThan: 0 })).posts.map(p => p.id), [id]);
    assert.equal((await listArchive(db, { view: 'published', olderThan: 0 })).total, 0);
    await assert.rejects(() => deleteArchivedPosts(db, [id], 'wrong'), error => error.status === 400);
    assert.equal((await db.get('SELECT caption FROM post WHERE id = ?', [id])).caption, 'Published regression post');
    assert.deepEqual((await unarchivePosts(db, [id])).unarchived, [id]);
    assert.equal((await listArchive(db, { view: 'published', olderThan: 0 })).total, 1);
    await archivePosts(db, [id]);
    assert.deepEqual((await deleteArchivedPosts(db, [id], 'delete 1 post')).deleted, [id]);
    assert.equal(await db.get('SELECT id FROM post WHERE id = ?', [id]), undefined);
  } finally {
    await db.close();
  }
});

// TC-136A: Test-mode destination and dry-run behavior without network calls.
test('TC-136A: Keep test dispatch isolated and never send in dry-run mode', async (t) => {
  const db = await openDb(':memory:');
  const previous = { testMode: config.testMode, dryRun: config.dryRun, webhook: { ...config.webhook } };
  try {
    config.testMode = true;
    config.dryRun = true;
    config.webhook.url = 'https://live.invalid/publish';
    config.webhook.testUrl = 'https://test.invalid/publish';
    const platform = { isTest: false, webhookUrl: 'https://platform.invalid/publish' };
    assert.equal(webhookUrlFor(platform), config.webhook.testUrl);
    assert.equal(webhookUrlFor({ ...platform, isTest: true }), testEndpointUrl());
    config.webhook.testUrl = null;
    assert.equal(webhookUrlFor(platform), testEndpointUrl());
    const send = t.mock.method(globalThis, 'fetch', async () => { throw new Error('Unexpected network call'); });
    const p = await db.run('INSERT INTO platform ("key", name, webhookUrl) VALUES (?, ?, ?)',
      ['regression-dry', 'Regression', platform.webhookUrl]);
    const post = await db.run('INSERT INTO post (platformId, caption, scheduledAt) VALUES (?, ?, ?)',
      [p.lastInsertRowid, 'Dry run regression', new Date(clock.now().getTime() - 60_000).toISOString()]);
    const id = post.lastInsertRowid;
    assert.equal(await dispatchDue(db), 1);
    assert.equal(send.mock.callCount(), 0);
    const history = await db.get('SELECT * FROM dispatch WHERE postId = ?', [id]);
    assert.equal(Number(history.dryRun), 1);
    assert.equal(history.url, testEndpointUrl());
    const row = await db.get('SELECT status, confirmedAt FROM post WHERE id = ?', [id]);
    assert.equal(row.status, 'posted');
    assert.ok(row.confirmedAt);
  } finally {
    config.testMode = previous.testMode;
    config.dryRun = previous.dryRun;
    Object.assign(config.webhook, previous.webhook);
    await db.close();
  }
});
