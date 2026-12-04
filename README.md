# CTR Social Scheduler

## Project summary

### One-sentence description of the project

CTR Social Scheduler helps Conversations to Remember (CTR) staff organize content, fill recurring posting slots, and manage social media publishing across Facebook, Instagram, and LinkedIn.

### Additional information about the project

The scheduler is a separate extension of the CTR CRM project, designed around the nonprofit's monthly content planning workflow. Staff can create posts, reuse images, inspect platform calendars, track content inventory, and monitor publishing results.

- **Add to Library:** The oldest eligible post fills the next available slot with a matching post type and, where applicable, Blue/Purple color.
- **Specific Date:** A post is assigned a chosen date and time and takes precedence over the ordinary library slot on that day.

The application uses React/Vite, Node.js/Express, SQLite or MariaDB, Google Calendar and Drive integrations, and n8n webhooks. Publishing is handled by the configured n8n workflow, not by direct social media API calls from the scheduler.

**Team:** Jaime Gudino and Alice Hui  
**Client:** Conversations to Remember  
**Release status (December 3, 2026):** Final local automated regression passed 114/114 tests. Live integration, production deployment, training and formal client acceptance require separate confirmation.

## Installation

### Prerequisites

- Git and authorized access to this repository.
- Node.js 24 (recommended; the package declares Node.js 22.13 or newer). The final local test run used Node.js 24.23.0.
- npm, included with Node.js, and a modern web browser.
- Optional: Docker with Compose for container deployment; cloudflared for a temporary test demonstration.
- Optional: a MariaDB server, authorized Google Cloud credentials, a dedicated test calendar and Drive folder, and an approved n8n test workflow.

### Add-ons

| Technology / service | Purpose |
|---|---|
| React and React Router | Web interface and navigation |
| Vite | Development server and client build |
| Node.js and Express | API and scheduling services |
| SQLite (`node:sqlite`) / MariaDB | Persistent data and schema migrations |
| sharp | Image conversion and processing |
| rrule | Recurring schedule support |
| Google Calendar and Drive APIs | Calendar synchronization and media storage |
| Google Auth Library | Google Workspace sign-in verification |
| n8n | Webhook-based publishing and status callbacks |
| Docker Compose / cloudflared | Container hosting and temporary remote demonstrations |

### Installation Steps

#### 1. Clone the repository and install dependencies

```bash
git clone https://github.com/gudino27/CTR-CRM_platform.git
cd CTR-CRM_platform/scheduler
node --version
npm --version
npm ci
```

The workspace lockfile is in `scheduler/`. Run installation, build and test commands from this directory. If cloning a private repository, authenticate with your authorized GitHub account.

On macOS with Homebrew, if an older Node.js installation is selected:

```bash
brew install node@24
export PATH="$(brew --prefix node@24)/bin:$PATH"
node --version
```

The PATH command applies to the current terminal session.

#### 2. Configure an isolated local test environment

For a **fresh checkout only**, create `scheduler/.env` using these settings. Do not overwrite an existing client or production configuration.

```bash
cat > .env <<'ENV'
PORT=3000
APP_URL=http://localhost:3000
DB_CLIENT=sqlite
DB_PATH=./data/scheduler.db
TIMEZONE=America/New_York
TEST_MODE=true
DRY_RUN=true
DEMO_USERS=true
BASIC_AUTH=
SUPER_ADMIN_EMAILS=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REFRESH_TOKEN=
GOOGLE_SIGNIN_CLIENT_ID=
GOOGLE_WORKSPACE_DOMAIN=
TEST_CALENDAR_ID=
CALENDAR_ID=
DRIVE_FOLDER_ID=
WEBHOOK_URL=
TEST_WEBHOOK_URL=
N8N_CALLBACK_SECRET=
N8N_CONFIRMS_POSTS=false
ENV
```

These values create a local demonstration without external Google services or live publishing. Keep it local: demo account selection is not production authentication. The dispatcher logs rather than sends requests with `DRY_RUN=true`. This setting does **not** disable Google Calendar synchronization if valid Google credentials are later configured. Never use production calendars or credentials for regression testing.

#### 3. Start the application

```bash
npm run dev
```

The command launches the server and Vite client together. Open the URL printed by Vite, normally <http://localhost:5173/>. The API defaults to port 3000. From another terminal, check:

```bash
curl http://localhost:3000/api/health
```

The response should identify the application as `ctr-scheduler` and indicate success. Choose **Demo Super Admin** on the sign-in screen to explore all pages; select other demo accounts to verify role restrictions. Use synthetic posts and images only. Stop the development servers with Ctrl+C.

To serve the built client from the API instead, stop the development servers and run:

```bash
npm run build
npm start
```

Open <http://localhost:3000/>. Do not run both server modes on the same port simultaneously.

#### 4. Database creation and seed data

The server automatically opens or creates its database, applies migrations and seeds Facebook, Instagram, LinkedIn and the Test platform, including default post types and schedule rules. The seed is not a library of real client posts. Create synthetic posts using Compose.

The default SQLite path is relative to the server workspace (`scheduler/server/data/scheduler.db` with the local configuration above). Local media is stored under the database's data directory. To rerun the seed against an isolated database:

```bash
npm run db:seed
```

Do not delete a database or media folder to reset a deployed installation. Back up both before upgrades.

#### 5. Run automated tests

From `scheduler/`, using a clean local environment with no production service credentials exported:

```bash
npm test
```

The Node.js test runner executes the server workspace suite. Its npm script sets `TIMEZONE=America/Los_Angeles` for deterministic test expectations, distinct from the application's New York default.

The recorded December 3, 2026 result was **114 tests passed, 0 failed, 0 cancelled, 0 skipped, 0 TODO**. See the [test log](testing/Test_Log.md) and [console screenshot](testing/evidence/sprint6_final_regression_results.png). Rerun tests after code changes. This result is for local automated tests, not live third-party verification.

#### 6. Optional: Connect Google Calendar and Drive

Only use resources authorized for testing.

1. Enable Google Calendar and Drive APIs in the authorized Google Cloud project.
2. Configure an OAuth client with this redirect URI: `http://localhost:5678/rest/oauth2-credential/callback`.
3. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TEST_CALENDAR_ID` and `DRIVE_FOLDER_ID` in `.env`. Retain the `GOOGLE_REFRESH_TOKEN=` line.
4. Run:

```bash
npm run google:token
```

Authorize the requested Calendar and `drive.file` scopes. The script saves the refresh token in `.env`. Restart the application. Check the actual test calendar and authorized Drive sharing separately; a working in-app preview is not proof of Drive permissions.

Google Workspace staff sign-in is configured separately using `GOOGLE_SIGNIN_CLIENT_ID` (OAuth Web client), `GOOGLE_WORKSPACE_DOMAIN` and the application's active user list. Configure authorized JavaScript origins for the actual deployed site. The Calendar/Drive refresh token does not configure staff sign-in. For a first production setup, authorized administrators may use the one-time setup account/code if no active Super Admin exists; add the real Super Admin accounts and remove the temporary setup account afterward.

#### 7. Optional: Docker deployment and temporary sharing

Use the isolated `.env` from Step 2. The Dockerfile uses Node.js 24 and builds the client. The default Compose service persists data in `scheduler-data`.

```bash
docker compose up -d --build
docker compose logs -f scheduler
```

Open <http://localhost:3000/>. Stop with `docker compose stop` to retain the named volumes. Do not remove volumes unless deliberately discarding test data.

For a temporary shared **test** demonstration, configure a strong unique `BASIC_AUTH` value first and keep `TEST_MODE=true`, `DRY_RUN=true`, and synthetic data only. Install cloudflared and run:

```bash
npm run share
```

The script starts a temporary tunnel and Docker Compose application. The URL changes between sessions; stop sharing with Ctrl+C. This is not a permanent production deployment. Do not expose demo sign-ins on a public endpoint without access protection.

MariaDB is supported as an alternative to SQLite. To use a separate approved database server, set `DB_CLIENT=mariadb` and `DATABASE_URL` (or the individual database settings below). The Compose file also includes an optional local `mariadb` profile. Confirm database credentials and backup procedures before migrating existing data. The repository includes a SQLite-to-MariaDB copy script; review its source and test migration on a backup before use.

### Server settings (.env)

| Variable | Purpose / default |
|---|---|
| `PORT`, `APP_URL` | API port (3000), external base URL for callbacks and media links |
| `DB_CLIENT`, `DB_PATH` | Database engine (sqlite) and local SQLite path |
| `DATABASE_URL` | MariaDB connection URL; alternatively set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` |
| `TIMEZONE` | Scheduling timezone; defaults to `America/New_York` |
| `TEST_MODE` | Enabled unless explicitly false; selects test calendar and test webhook routing |
| `DRY_RUN` | When true, logs dispatch instead of sending a request |
| `DEMO_USERS` | Seeds four demo roles only when test mode is enabled and this is true |
| `BASIC_AUTH` | Optional HTTP authentication for shared test environments |
| `SUPER_ADMIN_EMAILS` | Comma-separated initial authorized Super Admin email addresses |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` | Server OAuth credentials for Google APIs |
| `TEST_CALENDAR_ID`, `CALENDAR_ID` | Calendar selected in test or production mode respectively |
| `DRIVE_FOLDER_ID` | Authorized Google Drive media folder; use a separate test folder |
| `GOOGLE_SIGNIN_CLIENT_ID`, `GOOGLE_WORKSPACE_DOMAIN` | Staff Google sign-in client and optional allowed Workspace domain |
| `WEBHOOK_URL`, `TEST_WEBHOOK_URL` | Production fallback and test publishing destinations; Test platform uses the built-in endpoint |
| `N8N_CALLBACK_SECRET` | Secret required in `X-Callback-Secret` for external status callbacks when configured |
| `N8N_CONFIRMS_POSTS` | When true, accepted sends await publishing confirmation |
| `SESSION_IDLE_MINUTES`, `SESSION_MAX_HOURS` | Session limits, defaults 30 minutes and 8 hours |
| `MEDIA_TRASH_DAYS` | Media restore window; default 7 days |
| `ARCHIVE_AFTER_MONTHS` | Optional automatic archive age; unset disables automatic archiving |

**Production handoff:** Before setting `TEST_MODE=false` or `DRY_RUN=false` for live publishing, confirm the HTTPS hosting URL, approved accounts, database and backup plan, Google resources, webhook destinations and callback authentication with the client. Do not commit `.env`, tokens, passwords, database files or client media. Never run unapproved publishing tests against live social accounts.

## Functionality

1. **Sign-in:** Choose a demo role in local test mode. In an authorized production configuration, sign in with a verified Google account on the active user list.
2. **Compose:** Select platform, post type and applicable color. Enter a caption (including hashtags if desired), select or upload the required image, and optionally enter alt text. Preview the post and choose Add to Library or Specific Date.
3. **Library:** Inspect waiting, scheduled, published, failed and unconfirmed posts. Edit permitted posts, requeue failed posts, or confirm a sent post after checking it actually appeared on the social platform. Requeueing an unconfirmed send without checking risks duplicate publication.
4. **Calendar:** Review monthly schedules, empty/filled slots, fixed posts, blackout dates and week numbers. Authorized users may change slot type/color, pin or lock posts, edit posts and add holidays. With Google configured, the app also processes changes made directly in Google Calendar.
5. **Inventory:** Review available content against empty slots and identify upcoming content shortages.
6. **Media:** Upload, convert, preview, rotate or reuse images. Inspect platform compatibility and associated posts. Recently deleted media is retained for the configured restore window; restore actions require Super Admin access.
7. **Platforms:** Edit recurring schedule rules, post types, posting times, colors and blackout dates. Enable or disable scheduling. Facebook and Instagram use Blue/Purple rotation; LinkedIn supports alternating Mon/Wed/Fri and Tue/Thu weeks.
8. **Users and Permissions:** Super Admins administer permissions. Admins may manage users subject to restrictions. Managers have standard operational permissions by default but cannot manage users. Team Members have more limited permissions, including restrictions on editing scheduled posts. Actual access is enforced by the configured permission matrix.
9. **Notifications and Activity:** Review failed/unconfirmed sends, Calendar edits or conflicts, and the audit history, subject to role permissions.
10. **Archive:** Authorized users archive and unarchive published posts. Permanent deletion requires appropriate permissions and typed confirmation. Archiving policy must be agreed with the client.

### Scheduling behavior

- Matching library posts fill slots oldest first; recurring type and color patterns continue across months.
- Specific Date posts take precedence over ordinary library slots. Holidays can shift the subsequent Blue/Purple pattern.
- Blackouts exclude normal posting; manually locked/pinned slots have special preservation rules.
- Disabling a platform clears queued publishing times and associated Calendar events. Re-enabling restores future assignments and automatically reschedules missed library posts. A missed Specific Date post is marked failed for manual requeue rather than sent late.
- The earlier pause/resume choice workflow was removed. The old priority queue was superseded by the typed library model.
- Calendar synchronization is two-way when correctly configured. n8n performs actual publishing and reports status through the callback endpoint.

## Additional Documentation

- [Sprint 5 report](Sprints/Sprint_5/Sprint_Report/sprint5_report.md)
- [Sprint 5 demo video](https://youtu.be/sY_aCdxWlYM)
- [Sprint 6 report](Sprints/Sprint_6/Sprint_Report/sprint6_report.md) — included in the Sprint 6 submission; demo link pending recording.
- [Test Plan](testing/Test_Plan.md)
- [Test Cases](testing/Test_Cases.md)
- [Test Log](testing/Test_Log.md)
- [Client organization](https://conversationstoremember.org/)

Final system documentation, user manual, training evidence and final demo links should be added when their repository locations are confirmed.

