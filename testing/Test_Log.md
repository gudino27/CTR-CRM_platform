# CTR Social Scheduler — Test Log

**Project:** Conversations to Remember (CTR) Social Scheduler  
**Automated Test Execution:** November 9 and December 3, 2026  
**Manual Observation / Review:** November 16–17 and December 3–4, 2026 (reported)  
**Last Reviewed:** December 4, 2026  
**Testing Type:** Automated Backend Unit/Integration and Manual Frontend/Deployment Review  
**Testing Framework:** Node.js Built-in Test Runner (`node --test`)  
**Test Environment:** Local Development and Cloudflare Test Deployment  
**Test Status:** Final local automated regression passed; four manual passes reported; live integration / client verification open

---

## 1. Testing Overview

This log records the historical November 9 backend test run, November 16–17 manual observations, the final December 3 automated regression run and four December 3 tester-reported manual passes. Tests verify scheduling, date/time calculations, image validation, Google Calendar event construction, authentication, webhook payloads, database operations, post management APIs, permissions, notifications and archive behavior. Isolated databases and mock services were used to avoid altering client production data. Live external and client acceptance verification is tracked separately.

## 2. Testing Environment

| Component | Configuration |
|---|---|
| Operating System | macOS |
| Development Tool | Visual Studio Code |
| Programming Language | JavaScript (ES Modules) |
| Runtime — November 9 | Node.js 24.8.0 |
| Runtime — December 3 | Node.js 24.23.0 |
| Testing Framework | Node.js Test Runner |
| Database | SQLite (in-memory / temporary) |
| Backend Framework | Express.js |
| API Testing | Local HTTP requests |
| External Services | Controlled mocks; no live external API calls in automated tests |
| Test Command | `npm test` from `scheduler/` |
| Test Time Zone | `TIMEZONE=America/Los_Angeles` for the full suite; individual tests may set their own time zone |

```bash
cd scheduler
npm test
```

The December 3 automated regression tests and evidence were committed in [`367a0a2`](https://github.com/gudino27/CTR-CRM_platform/commit/367a0a2ace33342bc3c6d9e3bd3ddffe5bf2ef49). The dependency lockfile and fresh-installation verification were committed in [`2598d50`](https://github.com/gudino27/CTR-CRM_platform/commit/2598d50806520f3f2cd51b88ab2592ed02e0dfb6). All 114 tests also passed after the dependency update. Rerun after code or dependency changes.

## 3. Overall Test Results

| Date / run | Executed | Passed | Failed | Skipped | TODO |
| --- | --- | --- | --- | --- | --- |
| Nov 9 — historical backend suite | 107 | 107 | 0 | 0 | 0 |
| Dec 3 — seven new regression tests | 7 | 7 | 0 | 0 | 0 |
| Dec 3 — initial complete suite | 114 | 111 | 3 | 0 | 0 |
| Dec 3 — final complete suite | 114 | 114 | 0 | 0 | 0 |

| Final automated result — December 3 | Count |
| --- | --- |
| Total automated tests | 114 |
| Passed | 114 |
| Failed | 0 |
| Cancelled | 0 |
| Skipped | 0 |
| TODO | 0 |
| **Automated pass rate** | **100% (114/114)** |

The December 3 complete run reported 759.809292 ms. The initial full suite reported 111 passes and 3 failures. All seven new regression tests passed both independently and in the final run. See Section 6 for corrections and Section 8 for evidence.

## 4. Detailed Test Results

The test steps and expected outcomes are defined in [Test_Cases.md](Test_Cases.md). The following table entries record the assertions verified in the December 3 full-suite run; they are not independent live-service observations.

### 4.1 Date and Time Testing

**Test file(s):** `scheduler/server/test/unit/time.test.js`  
**Environment / scope:** Node.js installed; time utility module available.

| Test ID | Test Description | Actual Result (assertions passed) | Status |
| --- | --- | --- | --- |
| TC-001 | Parse `2026-11-09` | Returns `[2026, 11, 9]` | Pass |
| TC-002 | Parse invalid dates including `2026-02-30` and `2026-13-01` | Returns null | Pass |
| TC-003 | Convert UTC instant `2026-11-09T01:30:00Z` to Los Angeles local date | Returns November 8, 2026 | Pass |
| TC-004 | Convert 1 PM Eastern on November 9, 2026, to UTC | Returns 18:00 UTC | Pass |
| TC-005 | Format a UTC instant in Eastern time | Returns correct local time with `-05:00` offset | Pass |
| TC-006 | Convert 1 PM Eastern before and after spring DST transition | UTC offset changes while local time remains 1 PM | Pass |
| TC-007 | Convert 1 PM Eastern before and after fall DST transition | UTC offset changes while local time remains 1 PM | Pass |
| TC-008 | Parse invalid date-time values, including hour 25 and minute 75 | Returns null | Pass |
| TC-009 | Parse valid local date-time `2026-11-09T13:00` | Returns correct UTC instant | Pass |
| TC-010 | Calculate local date and next date across December 31 | Correct year transition | Pass |

**Results:** 10 passed, 0 failed.

### 4.2 Scheduling and Rotation Testing

**Test file(s):** `scheduler/server/test/unit/projection.test.js`; `scheduler/server/test/integration/schedulingChoices.test.js`; `scheduler/server/test/integration/slotTypeChanges.test.js`  
**Environment / scope:** Scheduling utility module available; synthetic platform and post type configurations prepared.

| Test ID | Test Description | Actual Result (assertions passed) | Status |
| --- | --- | --- | --- |
| TC-011 | Parse valid and invalid month strings | Valid month accepted; invalid months rejected | Pass |
| TC-012 | Generate three consecutive months starting from a local December date | Correct December–February sequence | Pass |
| TC-013 | Calculate inclusive month range between November and January | Returns November, December, January | Pass |
| TC-014 | Generate January 2026 posting slots for Monday and Friday | Nine slots generated on configured days | Pass |
| TC-015 | Generate slots with two post types and alternating colors | Blue/Purple and post types alternate correctly | Pass |
| TC-016 | Generate January and February schedules separately | Color and post type rotation continues across month boundary | Pass |
| TC-017 | Generate slots with multiple posting times and colors disabled | Times sorted; colors remain null | Pass |
| TC-018 | Match posts with slot type and color requirements | Only compatible posts match | Pass |
| TC-019 | Assign available posts to slots | Oldest compatible posts assigned first | Pass |
| TC-020 | Supply slots with incompatible posts | Unmatched slots are skipped | Pass |
| TC-021 | Insert a holiday post into an existing color rotation | Subsequent scheduled colors shift according to client requirements | Pass |
| TC-022 | Change posting days with existing scheduled posts | User can choose whether existing posts move or retain dates | Pass |
| TC-023 | Change the post type of a scheduled slot | Requested options for adjusting future rotation are supported | Pass |

**Results:** 13 passed, 0 failed.

### 4.3 Image Validation Testing

**Test file(s):** `scheduler/server/test/unit/imageRules.test.js`  
**Environment / scope:** Platform image validation rules available.

| Test ID | Test Description | Actual Result (assertions passed) | Status |
| --- | --- | --- | --- |
| TC-024 | Validate supported Instagram JPEG image | Accepted without warnings | Pass |
| TC-025 | Validate PNG image against Instagram JPEG restriction | Unsupported format warning | Pass |
| TC-026 | Validate 9 MB Instagram image | Exceeds 8 MB limit; warning returned | Pass |
| TC-027 | Validate Instagram image with 300-pixel width | Minimum-width warning | Pass |
| TC-028 | Validate portrait aspect ratio below Instagram minimum | Invalid portrait ratio detected | Pass |
| TC-029 | Validate landscape aspect ratio above Instagram maximum | Invalid landscape ratio detected | Pass |
| TC-030 | Validate images at accepted 4:5 and 1.91:1 boundaries | Both accepted | Pass |
| TC-031 | Validate PNG and WebP against Facebook rules | PNG accepted; WebP rejected | Pass |
| TC-032 | Validate LinkedIn image below minimum width and above file-size limit | Both violations reported | Pass |
| TC-033 | Validate WebP image and oversized image against Test platform | Supported WebP accepted; oversized image rejected | Pass |
| TC-034 | Validate Instagram image without dimensions | Missing-dimensions warning returned | Pass |

**Results:** 11 passed, 0 failed.

### 4.4 Image Metadata Testing

**Test file(s):** `scheduler/server/test/unit/imageInfo.test.js`  
**Environment / scope:** Synthetic image headers available; full conversion is tested separately.

| Test ID | Test Description | Actual Result (assertions passed) | Status |
| --- | --- | --- | --- |
| TC-035 | Read PNG header with known dimensions | PNG identified; dimensions extracted | Pass |
| TC-036 | Read baseline JPEG header | JPEG identified; dimensions extracted | Pass |
| TC-037 | Read progressive JPEG header | Progressive JPEG identified; dimensions extracted | Pass |
| TC-038 | Read VP8 WebP header | WebP dimensions extracted | Pass |
| TC-039 | Read VP8L WebP header | Lossless WebP dimensions extracted | Pass |
| TC-040 | Read VP8X WebP header | Extended WebP dimensions extracted | Pass |
| TC-041 | Process truncated or invalid PNG header | Returns null | Pass |
| TC-042 | Process JPEG with metadata segment before dimension marker | Correct dimensions extracted | Pass |
| TC-043 | Process invalid or unsupported input data | Returns null | Pass |
| TC-044 | Map supported MIME types to file extensions | Correct extension returned | Pass |
| TC-045 | Process incomplete JPEG header | Returns null | Pass |

**Results:** 11 passed, 0 failed.

### 4.5 Google Calendar Event Testing

**Test file(s):** `scheduler/server/test/unit/googleCalendar.test.js`  
**Environment / scope:** Test post, platform, and scheduling information available; no actual Google Calendar API calls.

| Test ID | Test Description | Actual Result (assertions passed) | Status |
| --- | --- | --- | --- |
| TC-046 | Build event for Instagram post | Event title is Instagram | Pass |
| TC-047 | Build event with caption and hashtags | Description contains both values | Pass |
| TC-048 | Build event without custom duration | Event lasts 15 minutes | Pass |
| TC-049 | Build event with 30-minute duration | Event lasts 30 minutes | Pass |
| TC-050 | Build event with and without Calendar color ID | Color assigned when provided | Pass |
| TC-051 | Build event for post ID 123 | Private metadata contains post ID `123` | Pass |
| TC-052 | Build event using application configuration | Event contains configured time zone | Pass |

**Results:** 7 passed, 0 failed.

### 4.6 Google Authentication Testing

**Test file(s):** `scheduler/server/test/unit/googleAuth.test.js`  
**Environment / scope:** Dummy OAuth configuration available; no real credentials required.

| Test ID | Test Description | Actual Result (assertions passed) | Status |
| --- | --- | --- | --- |
| TC-053 | Initialize OAuth without Client ID | Returns null | Pass |
| TC-054 | Initialize OAuth without Client Secret | Returns null | Pass |
| TC-055 | Initialize OAuth without Refresh Token | Returns null | Pass |
| TC-056 | Initialize OAuth using complete dummy credentials | OAuth2 client created | Pass |
| TC-057 | Initialize Calendar client without Calendar ID | Returns null | Pass |
| TC-058 | Initialize Calendar client with dummy configuration | Insert, patch, and remove methods available | Pass |

**Results:** 6 passed, 0 failed.

### 4.7 Post Dispatching and Payload Testing

**Test file(s):** `scheduler/server/test/unit/dispatch.test.js`  
**Environment / scope:** Test post, platform, and media objects available; no live publishing.

| Test ID | Test Description | Actual Result (assertions passed) | Status |
| --- | --- | --- | --- |
| TC-059 | Generate built-in test webhook URL | Correct local test endpoint returned | Pass |
| TC-060 | Select webhook for Test platform | Test endpoint selected | Pass |
| TC-061 | Select platform webhook based on configuration | Correct destination returned | Pass |
| TC-062 | Build publishing payload | Required post information correctly included | Pass |
| TC-063 | Build payload with image metadata | Media URL, MIME type, and alt text included | Pass |
| TC-064 | Build payload without media | Empty media array returned | Pass |
| TC-065 | Validate correctly structured payload | No validation errors | Pass |
| TC-066 | Validate payload with missing required strings | Required-field errors returned | Pass |
| TC-067 | Validate incorrect scheduling fields | Invalid date format, kind, and optional fields detected | Pass |
| TC-068 | Validate invalid media data | Media validation errors returned | Pass |

**Results:** 10 passed, 0 failed.

### 4.8 Database Testing

**Test file(s):** `scheduler/server/test/integration/db.test.js`  
**Environment / scope:** SQLite available; test database isolated from production.

| Test ID | Test Description | Actual Result (assertions passed) | Status |
| --- | --- | --- | --- |
| TC-069 | Initialize an in-memory database | Database opens and migration table exists | Pass |
| TC-070 | Initialize database and inspect migrations | Required migrations applied | Pass |
| TC-071 | Insert record with invalid foreign key | SQLite rejects invalid reference | Pass |
| TC-072 | Save record, close database, reopen, and retrieve record | Previously saved values remain available | Pass |
| TC-073 | Reopen database with previously applied migrations | No duplicate migrations created | Pass |

**Results:** 5 passed, 0 failed.

Historical note: TC-072 initially failed during earlier test development because SQLite result objects had a different JavaScript prototype; assertions were corrected to compare record values.

### 4.9 Post Management API Validation

**Test file(s):** `scheduler/server/test/integration/posts.test.js`  
**Environment / scope:** Local Express test server; in-memory database.

| Test ID | Test Description | Actual Result (assertions passed) | Status |
| --- | --- | --- | --- |
| TC-074 | Request post list from empty database | HTTP 200, empty list | Pass |
| TC-075 | Request posts using invalid filters | HTTP 400 | Pass |
| TC-076 | Create post with nonexistent platform | HTTP 400 | Pass |
| TC-077 | Edit nonexistent post | HTTP 404 | Pass |
| TC-078 | Requeue nonexistent post | HTTP 404 | Pass |
| TC-079 | Update status of nonexistent post | HTTP 404 | Pass |
| TC-080 | Delete nonexistent post | HTTP 404 | Pass |
| TC-081 | Request dispatch history for nonexistent post | HTTP 200, empty list | Pass |

**Results:** 8 passed, 0 failed.

### 4.10 Post Management Operations

**Test file(s):** `scheduler/server/test/integration/postOperations.test.js`  
**Environment / scope:** Local Express server; in-memory database; test platform and post type created; Google Calendar client disabled.

| Test ID | Test Description | Actual Result (assertions passed) | Status |
| --- | --- | --- | --- |
| TC-082 | Submit valid library post | HTTP 201; new queued post created | Pass |
| TC-083 | Create post and retrieve it from database and API | Saved post returned with correct values | Pass |
| TC-084 | Update caption of queued post | HTTP 200; caption updated | Pass |
| TC-085 | Attempt to edit a posted record | HTTP 409; modification rejected | Pass |
| TC-086 | Create Specific Date post using future date | HTTP 201; fixed schedule stored | Pass |
| TC-087 | Create two Specific Date posts within two hours | HTTP 409; conflict and alternative time returned | Pass |
| TC-088 | Requeue failed library post | Status resets to queued and error cleared | Pass |
| TC-089 | Update sending post through status callback | Status becomes posted; external post ID saved | Pass |
| TC-090 | Delete queued post | HTTP 204; database record removed | Pass |

**Results:** 9 passed, 0 failed.

### 4.11 Additional Security and Integration Test Cases

**Test file(s):** `scheduler/server/test/unit/permissions.test.js`; `scheduler/server/test/unit/projection.test.js`; additional integration files under `scheduler/server/test/integration/`  
**Environment / scope:** Isolated SQLite database, local API endpoints, mock external services.

| Test ID | Test Description | Actual Result (assertions passed) | Status |
| --- | --- | --- | --- |
| TC-112 | Test operations under different user roles | Actions allowed or denied based on assigned permissions | Pass |
| TC-113 | Modify role permissions; disable Manager deletion before previewing a risky grant | Current Manager defaults verified; risky-grant preview does not change permissions | Pass |
| TC-114 | Send authorized and unauthorized API requests | Unauthorized requests rejected with appropriate HTTP status | Pass |
| TC-115 | Test session expiration, logout, and revocation | Invalid or expired sessions denied access | Pass |
| TC-116 | Generate schedules using biweekly posting rules | Correct biweekly posting dates produced | Pass |
| TC-117 | Add blackout dates to existing posting schedules | Regular scheduled posts excluded from blackout dates | Pass |
| TC-118 | Disable and enable platform scheduling | Publishing times are cleared when disabled; existing slot assignments are preserved and scheduling is restored when enabled | Pass |
| TC-119 | Advance the test clock while a platform is disabled, then enable it | Missed library posts automatically receive distinct future scheduling slots | Pass |
| TC-120 | Lock or pin calendar slots, then modify schedule rules | Locked and pinned slots remain unchanged | Pass |
| TC-121 | Dispatch a due post to a successful mock webhook twice | Post published once and dispatch history recorded | Pass |
| TC-122 | Dispatch a post to a mock webhook returning HTTP 503 | Post marked failed and no automatic duplicate retry occurs | Pass |
| TC-123 | Submit valid, invalid, and unauthorized status callbacks | Publishing status updated correctly; invalid requests rejected | Pass |
| TC-124 | Create and update Calendar events, then disable the platform using a mock Calendar client | Events are created, updated, and removed correctly; Calendar metadata and publishing times are cleared when disabled | Pass |
| TC-125 | Simulate manual Google Calendar event changes | Changes synchronized to posts and recorded in audit history | Pass |
| TC-126 | Upload, duplicate, delete, and restore test images | Image lifecycle and deletion restrictions verified | Pass |
| TC-127 | Requeue a failed post and retry publishing | Post successfully published after manual requeue | Pass |
| TC-128 | Trigger post failure notifications and Calendar activity logging | Notifications, read status, resolution, and audit history verified | Pass |

**Results:** 17 passed, 0 failed.

TC-118, TC-119 and TC-124 initially failed on December 3. Their updated current-workflow assertions passed in the final run.

### 4.12 Final Automated Regression Cases

**Test file(s):** `scheduler/server/test/integration/finalRegression.test.js`  
**Environment / scope:** Node.js 24; isolated SQLite; synthetic records and mocked external calls.

| Test ID | Test Description | Actual Result (assertions passed) | Status |
| --- | --- | --- | --- |
| TC-129A | Simulate valid, invalid, unverified, wrong-domain, unknown and inactive Google accounts | Only verified, active, listed Workspace users accepted; invalid token returns 401 and unauthorized identities 403 | Pass |
| TC-130A | Read Manager defaults and Team Member permission flags from migrated database | Manager has all standard permissions except manageUsers; Team Member can create posts but cannot delete posts, manage users, edit scheduled posts or archive | Pass |
| TC-131A | Seed LinkedIn rules, generate December 2026 and January 2027 slots, then seed again | Alternating Mon/Wed/Fri and Tue/Thu dates, noon local time, no colors, continuous newsletter rotation and no duplicate rules | Pass |
| TC-132A | Insert Blue holiday anchor on ordinary posting day and generate January and February schedules | Earlier color unchanged; later colors alternate Purple/Blue without counting displaced slot | Pass |
| TC-133A | Mock successful dispatch with confirmations enabled, age unconfirmed post and scan repeatedly, then mark confirmed in database | One send; one overdue alert with no duplicate; confirmation resolves alert; no duplicate dispatch | Pass |
| TC-135A | Archive a synthetic published post, test invalid archive/delete, restore and permanently delete with correct typed confirmation | Only published posts archived; records preserved until confirmed deletion; restored post returns to published list; wrong confirmation rejected | Pass |
| TC-136A | Check test webhook routing, then execute dry-run dispatch with mocked fetch | Test destination selected; no network call; dry-run history recorded and simulated post marked confirmed | Pass |

**Results:** 7 passed, 0 failed.

---

## 5. Test Execution Summary by Category

| Testing Category | Passed | Failed | TODO |
| --- | --- | --- | --- |
| Date and Time Testing | 10 | 0 | 0 |
| Scheduling and Rotation Testing | 13 | 0 | 0 |
| Image Validation Testing | 11 | 0 | 0 |
| Image Metadata Testing | 11 | 0 | 0 |
| Google Calendar Event Testing | 7 | 0 | 0 |
| Google Authentication Testing | 6 | 0 | 0 |
| Post Dispatching and Payload Testing | 10 | 0 | 0 |
| Database Testing | 5 | 0 | 0 |
| Post Management API Validation | 8 | 0 | 0 |
| Post Management Operations | 9 | 0 | 0 |
| Additional Security and Integration Test Cases | 17 | 0 | 0 |
| Final Automated Regression Cases | 7 | 0 | 0 |
| **Total** | 114 | 0 | 0 |

## 6. Issues and Observations
### 6.1 Resolved Testing Issues

| Issue | Resolution | Status |
|---|---|---|
| Duplicate JavaScript imports (earlier development) | Removed duplicate declarations | Resolved |
| Incorrect Google Calendar test import path (earlier development) | Moved file into correct directory | Resolved |
| SQLite object prototype mismatch in TC-072 (earlier development) | Compared individual field values | Resolved |
| Node.js v22.11.0 failed to load `node:sqlite` (Dec 3) | Installed Node.js 24 with Homebrew and activated v24.23.0 in terminal | Resolved for local test run |
| TC-113 assumed Manager lacked delete permission | Verified current default and explicitly disabled deletion before previewing a risky grant | Updated; final run passed |
| TC-118 expected removed `paused` and `/resume` API behavior | Tested `PATCH` with `enabled: false/true`, clearing and restoring scheduling | Passed individually and in full suite |
| TC-119 expected removed manual resume choices | Tested automatic reassignment of missed library posts to distinct future slots | Passed individually and in full suite |
| TC-124 expected Calendar removal after changing obsolete `paused` field | Disabled platform with `enabled = 0` and explicitly synchronized; retained removal and metadata assertions | Passed individually and in full suite |

These were test-environment or test-expectation issues. No production application defect or application-code fix is inferred from these corrections.

### 6.2 Environment Warnings

Node.js displayed an experimental SQLite warning in the historical run; it did not prevent successful database operations. On December 3 the older Node.js version blocked execution before any new test ran. Node.js 24.23.0 resolved the runtime issue. The dry-run console message in the final suite is expected; TC-136A asserts no network request was made.

### 6.3 Completed Client Requirements (Automated Scope)

| Test ID | Requirement | Local result |
|---|---|---|
| TC-021, TC-132A | Holiday color rotation, including the displaced slot | Pass |
| TC-022 | Keep or move existing posts when posting days change | Pass |
| TC-023 | Requested slot post type rotation choices | Pass |
| TC-118–119 | Platform on/off and automatic missed-library rescheduling | Pass |
| TC-129A, TC-130A | Mock Workspace identity policy and current default permissions | Pass |
| TC-131A | Seeded LinkedIn alternating weeks and newsletter rotation | Pass |
| TC-133A | Simulated unconfirmed dispatch and alert resolution | Pass |
| TC-135A | Local archive/unarchive and guarded permanent deletion | Pass |
| TC-136A | Test routing and dry-run isolation | Pass |

These automated checks do not verify the corresponding deployed workflows or client approval.

### 6.4 Final Regression Testing

The initial 114-case run on December 3 had 111 passes and three failures (TC-118, TC-119 and TC-124). After test updates, the full suite passed all 114 cases, with zero failures, cancellations, skips or TODOs. TC-119 now checks missed library posts only; a separate deployed verification of missed Specific Date behavior is not recorded. No external service acceptance is inferred.

---

## 7. Frontend and External Verification Status

### 7.1 Recorded Results Summary

| Group | Pass | Partial | Blocked | Pending | Total |
| --- | --- | --- | --- | --- | --- |
| Current automated TC-001–090, TC-112–128, seven A-cases | 114 | 0 | 0 | 0 | 114 |
| Historical/reported frontend TC-091–105 | 15 | 0 | 0 | 0 | 15 |
| External/acceptance TC-106–111 | 5 | 0 | 0 | 1 | 6 |
| Final-release TC-129–137 (manual / external) | 9 | 0 | 0 | 0 | 9 |
| **Total** | 143 | 0 | 0 | 1 | 144 |

The December 3 local automated suite passed 114/114, including the rerun after dependency remediation. The inventory includes 15 historical manual passes (including retired TC-102), four manual passes reported by Alice on December 3, and ten technical passes confirmed by Alice on December 4 based on Jaime’s verification. Current total: 143 recorded or reported passes, 0 Partial, 0 Blocked, 1 Pending (TC-111), out of 144 cases. The automated pass rate is 100%; the aggregate 99.31% is not a production acceptance rate. The 14 newly reported manual/technical results are not independently documented with case-level execution evidence; seven A-cases remain separate automated checks.

### 7.2 Manual Browser Observations — November 16, 2026

| Area / action | Observed result | Limit |
| --- | --- | --- |
| Compose Facebook Specific Date post with caption `Testing`, JPEG, Nov 20 at 1 PM ET | Post saved after reported Google token issue was addressed | In-app only; not proof of live publishing |
| Scheduler Calendar for November 2026 | Fixed-date Facebook post at 1 PM; normal slot displaced | Actual Google Calendar not inspected |
| Media page | `IMG_5705.jpeg` preview, details, platform checks and associated post displayed | Does not verify Drive sharing |
| Open Google Drive image link | Google requests access | Approved staff access was not verified at this observation; superseded by Dec 4 confirmation |
| Demo Team Member directly opens `/users`, `/permissions`, `/activity`, `/archive` | Not available | Selected page-level restrictions only |
| Demo Admin opens `/users` and `/permissions` | Users available; Permissions denied | Production Workspace and remaining roles not fully checked |
| n8n execution history and production Workspace sign-in | Not available / not exercised | Live verification was open at the November observation; superseded by Dec 4 teammate confirmation |

**Incident:** Scheduling initially displayed `The image did not upload. Choose another one.` Jaime subsequently reported an expired Google token; the post saved on retry. The failure cause and automated refresh behavior were not independently reproduced or logged.

### 7.3 External/Acceptance Case Disposition

| ID | Procedure | Expected result | Recorded status |
| --- | --- | --- | --- |
| TC-106 | Schedule a post and inspect designated Google test calendar | Correct event with matching date, time, platform and caption | Pass (teammate-reported, Dec 4; previously Partial — in-app schedule verified; actual Calendar not inspected) |
| TC-107 | Upload/reuse media and check authorized Google Drive access | File stored and readable by approved staff | Pass (teammate-reported, Dec 4; previously Blocked — Drive requests access for tester) |
| TC-108 | Execute approved n8n test workflow | Correct webhook payload, execution and callback | Pass (teammate-reported, Dec 4; previously Blocked — Jaime controls n8n) |
| TC-109 | Run Compose → Schedule → Google event → test dispatch → callback | Consistent post/status across services | Pass (teammate-reported, Dec 4; previously Partial — in-app Compose/Calendar verified; external flow not verified) |
| TC-110 | Verify user roles, API permissions and production Workspace sign-in | Only authorized users and operations allowed | Pass (teammate-reported, Dec 4; previously Partial — selected page checks and local automated policy checks passed; deployed SSO and broader API checks outstanding) |
| TC-111 | Client reviews final workflows, limitations and deployment | Client signs off or records issues | Pending — final acceptance not provided |

### 7.4 Final-Release Manual and Deployed Regression Cases

| ID | Procedure | Expected result | Recorded status |
| --- | --- | --- | --- |
| TC-129 | Attempt Workspace sign-in with approved, unlisted and outside accounts | Workspace domain, app user list and client two-step protection enforced | Pass (teammate-reported, Dec 4; previously Blocked — client Workspace setup; TC-129A passed locally) |
| TC-130 | Manager and Team Member edit scheduled posts, schedules, media and users | Manager manages content/schedules, not users; Team Member cannot edit scheduled posts | Pass (tester-reported; environment/build not confirmed) |
| TC-131 | Verify LinkedIn alternating weeks including year change | Mon/Wed/Fri alternates with Tue/Thu across week boundaries | Pass (tester-reported; environment/build not confirmed) |
| TC-132 | Insert holiday post into Blue/Purple schedule; inspect later slots and displaced post | Holiday color shifts later colors; displaced library post stays available | Pass (tester-reported; environment/build not confirmed) |
| TC-133 | In n8n verify posted/failed callback, retry and unconfirmed alert | Status, notifications, failures and requeue work correctly | Pass (teammate-reported, Dec 4; previously Blocked — Jaime/n8n; TC-133A passed locally with mocks) |
| TC-134 | Inspect Drive image through approved staff accounts; attempt media restore under each role | Approved staff can open; only Super Admin restores from Recently Deleted | Pass (teammate-reported, Dec 4; previously Blocked — Drive permissions; no new A-case) |
| TC-135 | Inspect Archive and a past published Google Calendar event | Archive follows client policy; historical Calendar events remain available | Pass (teammate-reported, Dec 4; previously Pending — client policy and deployed Calendar; TC-135A passed locally) |
| TC-136 | Inspect TEST_MODE, DRY_RUN, test calendar and webhook destinations | Test execution cannot publish to live social accounts | Pass (teammate-reported, Dec 4; previously Blocked — deployed server configuration; TC-136A passed locally) |
| TC-137 | Recheck Inventory, Notifications, Activity, Archive, roles and month navigation on final version | Current pages function for authorized roles; unauthorized pages blocked | Pass (tester-reported; environment/build not confirmed) |

On December 3, 2026, Alice reported that TC-130, TC-131, TC-132 and TC-137 passed manual functional verification. These four results are recorded as tester-reported passes; the specific test environment/build and individual execution screenshots were not identified in the confirmation. The production/deployed scope of these cases is not independently established. On December 4, 2026, Alice confirmed that Jaime had verified the ten previously open technical cases (TC-106–110, TC-129, TC-133–136) and that their expected results were met. These are recorded as teammate-reported passes, superseding the earlier partial, blocked and pending technical statuses. Individual execution logs, dates, build identifiers and external-service screenshots were not supplied with this confirmation. TC-111 (client acceptance) remains pending; product handoff and acceptance are scheduled for discussion on December 7, 2026.

### 7.5 Fresh Installation and Dependency Security Verification

**Execution Date:** December 3, 2026  
**Environment:** macOS, Node.js v24.23.0  
**Base Commit:** 367a0a2

| Verification | Actual Result | Status |
|---|---|---|
| Fresh repository checkout | Repository cloned successfully | Pass |
| Dependency installation | 133 packages installed successfully | Pass |
| Initial security audit | 4 high and 1 moderate vulnerability reported | Resolved |
| Dependency remediation | 10 packages updated using npm audit fix | Pass |
| Final security audit | 0 vulnerabilities reported by npm | Pass |
| Automated regression | 114 passed, 0 failed | Pass |
| Frontend production build | 126 modules compiled successfully | Pass |
| Application startup | Server running on port 3100 | Pass |
| Frontend verification | Application functionality confirmed by tester | Pass |
| Original repository regression | 114 passed after dependency updates | Pass |

The updated package-lock.json was transferred to the original repository after successful verification in an isolated checkout. No application source code changes were required.

The remaining dependency deprecation and fsevents installation warnings did not prevent installation, testing, or application startup.

This local installation does not independently verify live external integrations. The team subsequently reported those technical cases passed on December 4; formal client acceptance remains pending.

---


## 8. Test Evidence

### 8.1 Historical Automated Evidence

November 9: 107 passed, zero failed, skipped or TODO.

- [`final_test_results_1.png`](evidence/final_test_results_1.png) — historical execution.
- [`final_test_results_2.png`](evidence/final_test_results_2.png) — historical summary.

### 8.2 Final Automated Regression Evidence

December 3: 114 passed, zero failed, cancelled, skipped or TODO.

- [`sprint6_final_regression_results.png`](evidence/sprint6_final_regression_results.png) — final console output; saved by the tester.

### 8.3 Manual Evidence to Add

If permitted, copy November 16 screenshots into `testing/evidence/` with descriptive filenames (e.g. `compose_specific_date.png`, `calendar_fixed_post.png`, `media_details.png`, `drive_access_blocked.png`, `team_member_denied.png`, `admin_users.png`). These are suggested names, not verified committed files.

### 8.4 Limits of Current Verification

- Mocked tests are not evidence of live Google Calendar, Drive, Workspace or n8n behavior.
- Page-level denial does not replace deployed API authorization testing.
- Local archive tests do not establish client retention policy or historical Calendar preservation.
- Local dry-run tests do not verify deployed server settings.
- Four manual passes were reported on December 3 and ten technical passes were confirmed on December 4. Case-level evidence/build details were not supplied. Formal client acceptance is not recorded.
- The regression and dependency update commits are recorded in Section 2.

---

## 9. Testing Conclusion

The final local automated suite passed **114/114 (100%)** on December 3, 2026. The December 3 local automated suite passed 114/114, including the rerun after dependency remediation. The inventory includes 15 historical manual passes (including retired TC-102), four manual passes reported by Alice on December 3, and ten technical passes confirmed by Alice on December 4 based on Jaime’s verification. Current total: 143 recorded or reported passes, 0 Partial, 0 Blocked, 1 Pending (TC-111), out of 144 cases. The automated pass rate is 100%; the aggregate 99.31% is not a production acceptance rate. The 14 newly reported manual/technical results are not independently documented with case-level execution evidence; seven A-cases remain separate automated checks.
