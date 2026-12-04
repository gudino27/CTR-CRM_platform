# CTR Social Scheduler — Test Cases

**Project:** Conversations to Remember (CTR) Social Scheduler  
**Document Type:** Software Test Cases  
**Prepared Date:** November 9, 2026  
**Last Reviewed:** December 4, 2026  
**Testing Framework:** Node.js Built-in Test Runner  
**Testing Environment:** Local Development and Test Environments  
**Document Status:** Technical cases passed (automated or reported); client acceptance pending

---

## 1. Introduction

### 1.1 Purpose

This document defines the test cases used to verify functionality, reliability and correctness of the CTR Social Scheduler. It covers backend functions, databases, APIs, frontend workflows and external integrations. Actual execution history and evidence are maintained in [Test_Log.md](Test_Log.md).

### 1.2 Testing Approach

1. Unit testing: individual backend functions.
2. Integration testing: application components, API and database interactions.
3. Functional testing: frontend behavior through user interactions.
4. End-to-end and acceptance testing: complete workflows and client requirements.

### 1.3 Test Status Definitions

| Status | Description |
|---|---|
| Pass | Executed and met expected results |
| Fail | Executed and did not meet expected results |
| TODO | Defined automated test not yet implemented |
| Pending | Planned; formal execution not recorded |
| Blocked | Access, configuration or client decision prevents completion |
| Partial | Some steps verified; full case not verified |
| Retired | No longer a current client requirement; historical outcome retained |

---

## 2. Automated Unit Test Cases

### 2.1 Date and Time Testing

**Test file(s):** `scheduler/server/test/unit/time.test.js`  
**Preconditions:** Node.js installed; time utility module available.

| Test ID | Test Steps / Input | Expected Result | Status |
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

**December 3 results:** 10 passed, 0 failed.

### 2.2 Scheduling and Rotation Testing

**Test file(s):** `scheduler/server/test/unit/projection.test.js`; `scheduler/server/test/integration/schedulingChoices.test.js`; `scheduler/server/test/integration/slotTypeChanges.test.js`  
**Preconditions:** Scheduling utility module available; synthetic platform and post type configurations prepared.

| Test ID | Test Steps / Input | Expected Result | Status |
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

**December 3 results:** 13 passed, 0 failed.

TC-022 and TC-023 are integration checks included here by functional category.

### 2.3 Image Validation Testing

**Test file(s):** `scheduler/server/test/unit/imageRules.test.js`  
**Preconditions:** Platform image validation rules available.

| Test ID | Test Steps / Input | Expected Result | Status |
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

**December 3 results:** 11 passed, 0 failed.

### 2.4 Image Metadata Testing

**Test file(s):** `scheduler/server/test/unit/imageInfo.test.js`  
**Preconditions:** Synthetic image headers available; full conversion is tested separately.

| Test ID | Test Steps / Input | Expected Result | Status |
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

**December 3 results:** 11 passed, 0 failed.

### 2.5 Google Calendar Event Testing

**Test file(s):** `scheduler/server/test/unit/googleCalendar.test.js`  
**Preconditions:** Test post, platform, and scheduling information available; no actual Google Calendar API calls.

| Test ID | Test Steps / Input | Expected Result | Status |
| --- | --- | --- | --- |
| TC-046 | Build event for Instagram post | Event title is Instagram | Pass |
| TC-047 | Build event with caption and hashtags | Description contains both values | Pass |
| TC-048 | Build event without custom duration | Event lasts 15 minutes | Pass |
| TC-049 | Build event with 30-minute duration | Event lasts 30 minutes | Pass |
| TC-050 | Build event with and without Calendar color ID | Color assigned when provided | Pass |
| TC-051 | Build event for post ID 123 | Private metadata contains post ID `123` | Pass |
| TC-052 | Build event using application configuration | Event contains configured time zone | Pass |

**December 3 results:** 7 passed, 0 failed.

### 2.6 Google Authentication Testing

**Test file(s):** `scheduler/server/test/unit/googleAuth.test.js`  
**Preconditions:** Dummy OAuth configuration available; no real credentials required.

| Test ID | Test Steps / Input | Expected Result | Status |
| --- | --- | --- | --- |
| TC-053 | Initialize OAuth without Client ID | Returns null | Pass |
| TC-054 | Initialize OAuth without Client Secret | Returns null | Pass |
| TC-055 | Initialize OAuth without Refresh Token | Returns null | Pass |
| TC-056 | Initialize OAuth using complete dummy credentials | OAuth2 client created | Pass |
| TC-057 | Initialize Calendar client without Calendar ID | Returns null | Pass |
| TC-058 | Initialize Calendar client with dummy configuration | Insert, patch, and remove methods available | Pass |

**December 3 results:** 6 passed, 0 failed.

### 2.7 Post Dispatching and Payload Testing

**Test file(s):** `scheduler/server/test/unit/dispatch.test.js`  
**Preconditions:** Test post, platform, and media objects available; no live publishing.

| Test ID | Test Steps / Input | Expected Result | Status |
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

**December 3 results:** 10 passed, 0 failed.

---

## 3. Automated Integration Test Cases

### 3.1 Database Testing

**Test file(s):** `scheduler/server/test/integration/db.test.js`  
**Preconditions:** SQLite available; test database isolated from production.

| Test ID | Test Steps / Input | Expected Result | Status |
| --- | --- | --- | --- |
| TC-069 | Initialize an in-memory database | Database opens and migration table exists | Pass |
| TC-070 | Initialize database and inspect migrations | Required migrations applied | Pass |
| TC-071 | Insert record with invalid foreign key | SQLite rejects invalid reference | Pass |
| TC-072 | Save record, close database, reopen, and retrieve record | Previously saved values remain available | Pass |
| TC-073 | Reopen database with previously applied migrations | No duplicate migrations created | Pass |

**December 3 results:** 5 passed, 0 failed.

### 3.2 Post Management API Validation

**Test file(s):** `scheduler/server/test/integration/posts.test.js`  
**Preconditions:** Local Express test server; in-memory database.

| Test ID | Test Steps / Input | Expected Result | Status |
| --- | --- | --- | --- |
| TC-074 | Request post list from empty database | HTTP 200, empty list | Pass |
| TC-075 | Request posts using invalid filters | HTTP 400 | Pass |
| TC-076 | Create post with nonexistent platform | HTTP 400 | Pass |
| TC-077 | Edit nonexistent post | HTTP 404 | Pass |
| TC-078 | Requeue nonexistent post | HTTP 404 | Pass |
| TC-079 | Update status of nonexistent post | HTTP 404 | Pass |
| TC-080 | Delete nonexistent post | HTTP 404 | Pass |
| TC-081 | Request dispatch history for nonexistent post | HTTP 200, empty list | Pass |

**December 3 results:** 8 passed, 0 failed.

### 3.3 Post Management Operations

**Test file(s):** `scheduler/server/test/integration/postOperations.test.js`  
**Preconditions:** Local Express server; in-memory database; test platform and post type created; Google Calendar client disabled.

| Test ID | Test Steps / Input | Expected Result | Status |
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

**December 3 results:** 9 passed, 0 failed.

### 3.4 Additional Security and Integration Test Cases

**Test file(s):** `scheduler/server/test/unit/permissions.test.js`; `scheduler/server/test/unit/projection.test.js`; additional integration files under `scheduler/server/test/integration/`  
**Preconditions:** Isolated SQLite database, local API endpoints, mock external services.

| Test ID | Test Steps / Input | Expected Result | Status |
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

**December 3 results:** 17 passed, 0 failed.

TC-113 was updated for the Manager default permissions introduced in the November 13 changes. Initial full-suite failures TC-118 and TC-119 exercised removed pause/resume operations; TC-124 also used the obsolete paused field. Tests were updated to use the current enabled/disabled behavior, including explicit synchronization in TC-124. All three passed individually and in the final full-suite run. No application code fix is claimed. TC-119 verifies missed library posts; missed Specific Date post behavior is not covered by that replacement.

### 3.5 Final Automated Regression Cases

**Test file(s):** `scheduler/server/test/integration/finalRegression.test.js`  
**Preconditions:** Node.js 24; isolated SQLite; synthetic records and mocked external calls.

| Test ID | Test Steps / Input | Expected Result | Status |
| --- | --- | --- | --- |
| TC-129A | Simulate valid, invalid, unverified, wrong-domain, unknown and inactive Google accounts | Only verified, active, listed Workspace users accepted; invalid token returns 401 and unauthorized identities 403 | Pass |
| TC-130A | Read Manager defaults and Team Member permission flags from migrated database | Manager has all standard permissions except manageUsers; Team Member can create posts but cannot delete posts, manage users, edit scheduled posts or archive | Pass |
| TC-131A | Seed LinkedIn rules, generate December 2026 and January 2027 slots, then seed again | Alternating Mon/Wed/Fri and Tue/Thu dates, noon local time, no colors, continuous newsletter rotation and no duplicate rules | Pass |
| TC-132A | Insert Blue holiday anchor on ordinary posting day and generate January and February schedules | Earlier color unchanged; later colors alternate Purple/Blue without counting displaced slot | Pass |
| TC-133A | Mock successful dispatch with confirmations enabled, age unconfirmed post and scan repeatedly, then mark confirmed in database | One send; one overdue alert with no duplicate; confirmation resolves alert; no duplicate dispatch | Pass |
| TC-135A | Archive a synthetic published post, test invalid archive/delete, restore and permanently delete with correct typed confirmation | Only published posts archived; records preserved until confirmed deletion; restored post returns to published list; wrong confirmation rejected | Pass |
| TC-136A | Check test webhook routing, then execute dry-run dispatch with mocked fetch | Test destination selected; no network call; dry-run history recorded and simulated post marked confirmed | Pass |

**December 3 results:** 7 passed, 0 failed.

---

## 4. Frontend Functional Test Cases

### 4.1 Historical Frontend Cases

| ID | Test Procedure | Expected Result | Recorded Status |
| --- | --- | --- | --- |
| TC-091 | Open the application and navigate between available pages | Available pages open without errors | Pass (reported) |
| TC-092 | Submit Compose without required fields | Missing fields block submission | Pass (reported) |
| TC-093 | Create a valid post | Post saved to Library or Calendar | Pass (reported) |
| TC-094 | Upload a supported image and preview it | Correct image appears | Pass (reported) |
| TC-095 | Try an unsupported or oversized image | A suitable warning is shown | Pass (reported) |
| TC-096 | Rotate or replace an image before publishing | Updated media appears | Pass (reported) |
| TC-097 | Open Library and inspect saved posts | Posts and details display correctly | Pass (reported) |
| TC-098 | Schedule a Specific Date post and inspect Calendar | Post appears on chosen date and time | Pass (reported; browser check observed) |
| TC-099 | Edit an eligible scheduled post | Allowed changes persist | Pass (reported) |
| TC-100 | Navigate Calendar dates/views | Display matches selected period | Pass (reported; current-build regression needed) |
| TC-101 | Update platform posting days/times | Settings save and affect eligible slots | Pass (reported) |
| TC-102 | Pause and resume platform through the older UI | Earlier requirement was met | Pass (historical; retired from current UI acceptance) |
| TC-103 | Delete eligible media and restore it | Retention and permissions enforced | Pass (reported) |
| TC-104 | Use different roles and attempt restricted actions | Unauthorized actions unavailable | Pass (reported; partial browser checks observed) |
| TC-105 | Inspect activity history and sessions | History and session handling behave correctly | Pass (reported) |

Historical frontend total: 15 reported passes, including retired TC-102. These are not a new December 3 manual run.

### 4.2 Guided Browser Check Results — November 16, 2026

| Action | Observed Result | Evidence / Limit |
| --- | --- | --- |
| Compose Facebook Specific Date post with caption `Testing`, JPEG, Nov 20 at 1 PM ET | Post saved after reported Google token issue was addressed | In-app only; not proof of live publishing |
| Scheduler Calendar for November 2026 | Fixed-date Facebook post at 1 PM; normal slot displaced | Actual Google Calendar not inspected |
| Media page | `IMG_5705.jpeg` preview, details, platform checks and associated post displayed | Does not verify Drive sharing |
| Open Google Drive image link | Google requests access | Approved staff access was not verified at this observation; superseded by Dec 4 confirmation |
| Demo Team Member directly opens `/users`, `/permissions`, `/activity`, `/archive` | Not available | Selected page-level restrictions only |
| Demo Admin opens `/users` and `/permissions` | Users available; Permissions denied | Production Workspace and remaining roles not fully checked |
| n8n execution history and production Workspace sign-in | Not available / not exercised | Live verification was open at the November observation; superseded by Dec 4 teammate confirmation |

A Google token was reported expired during initial scheduling; the test post saved on retry. Token refresh behavior was not independently verified at this observation.

### 4.3 Manual Test Evidence Standard

Record date, Git commit/build, role, steps, expected and actual results, status, and screenshot/log reference.

---

## 5. External Integration and Acceptance Cases

| ID | Procedure | Expected Result | Current recorded status |
| --- | --- | --- | --- |
| TC-106 | Schedule a post and inspect designated Google test calendar | Correct event with matching date, time, platform and caption | Pass (teammate-reported, Dec 4; previously Partial — in-app schedule verified; actual Calendar not inspected) |
| TC-107 | Upload/reuse media and check authorized Google Drive access | File stored and readable by approved staff | Pass (teammate-reported, Dec 4; previously Blocked — Drive requests access for tester) |
| TC-108 | Execute approved n8n test workflow | Correct webhook payload, execution and callback | Pass (teammate-reported, Dec 4; previously Blocked — Jaime controls n8n) |
| TC-109 | Run Compose → Schedule → Google event → test dispatch → callback | Consistent post/status across services | Pass (teammate-reported, Dec 4; previously Partial — in-app Compose/Calendar verified; external flow not verified) |
| TC-110 | Verify user roles, API permissions and production Workspace sign-in | Only authorized users and operations allowed | Pass (teammate-reported, Dec 4; previously Partial — selected page checks and local automated policy checks passed; deployed SSO and broader API checks outstanding) |
| TC-111 | Client reviews final workflows, limitations and deployment | Client signs off or records issues | Pending — final acceptance not provided |

**Group:** 5 Pass (teammate-reported), 1 Pending (TC-111).

### 5.1 Additional Final-Release Regression Cases (Manual / Deployed)

| ID | Procedure | Expected Result | Current recorded status |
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

The corresponding automated A-cases in Section 3.5 do not establish deployed or external acceptance.

On December 3, 2026, Alice reported that TC-130, TC-131, TC-132 and TC-137 passed manual functional verification. These four results are recorded as tester-reported passes; the specific test environment/build and individual execution screenshots were not identified in the confirmation. The production/deployed scope of these cases is not independently established. On December 4, 2026, Alice confirmed that Jaime had verified the ten previously open technical cases (TC-106–110, TC-129, TC-133–136) and that their expected results were met. These are recorded as teammate-reported passes, superseding the earlier partial, blocked and pending technical statuses. Individual execution logs, dates, build identifiers and external-service screenshots were not supplied with this confirmation. TC-111 (client acceptance) remains pending; product handoff and acceptance are scheduled for discussion on December 7, 2026.

---

## 6. Client Requirement Traceability

| Requirement | Tests | Verification |
| --- | --- | --- |
| Required caption/image; optional alt text; hashtags in caption | TC-092–095, TC-137 | Earlier frontend passes; TC-137 manual regression reported passed |
| Typed Library / Specific Date and slot displacement | TC-019–023, TC-093, TC-098, TC-132/132A | Local tests and Nov 16 in-app check; TC-132 manual pass reported |
| Alternating Blue/Purple / holiday posts | TC-015–016, TC-021, TC-132/132A | Local projection passed; TC-132 manual pass reported |
| Changing schedule days/types, keeping/moving posts | TC-022–023, TC-101 | Automated and prior manual passes |
| LinkedIn alternating weeks | TC-116, TC-131/131A | Seeded cadence/rotation passed locally; TC-131 manual pass reported |
| Team Member/Manager/Super Admin privileges | TC-104, TC-110, TC-112–115, TC-130/130A | Local checks passed; TC-130 tester-reported pass; TC-110 and TC-129 teammate-reported passes |
| Media restoration and Drive access | TC-103, TC-107, TC-126, TC-134 | Local checks passed; TC-107 and TC-134 teammate-reported passes |
| Blackout and locked/pinned slots | TC-117, TC-120 | Automated passed |
| Platform scheduling on/off; retired pause UI | TC-118–119, TC-102 (retired) | Current on/off and missed library behavior passed locally; old UI history retained |
| Google Calendar sync | TC-046–052, TC-106, TC-124–125 | Automated mocks passed; TC-106 teammate-reported pass |
| n8n callbacks and notifications | TC-059–068, TC-108–109, TC-121–123, TC-127–128, TC-133/133A | Local/mocked checks passed; TC-108, TC-109 and TC-133 teammate-reported passes |
| Workspace sign-in and two-step protection | TC-110, TC-129/129A | Mocked policy passed; TC-110 and TC-129 teammate-reported passes |
| Archive and historical Calendar events | TC-135/135A | Local archive lifecycle passed; TC-135 teammate-reported pass |
| Test/production separation | TC-136/136A | Local routing/dry-run passed; TC-136 teammate-reported pass |
| Client acceptance | TC-111 | Pending |

---

## 7. Test Execution Instructions

### 7.1 Automated Tests

From the `scheduler/` directory, using supported Node.js (22.13 or newer; December 3 run used 24.23.0):

```bash
npm ci
npm test
```

The new tests can be executed separately with `node --test server/test/integration/finalRegression.test.js`. Record the commit/build, date, results and failures.

### 7.2 Manual / Integration Tests

Use authorized demo/test accounts and verify the configured test calendar and webhook destinations. Record both the application and external service result. If access is unavailable, mark Blocked. Do not publish to live accounts without explicit client authorization.

### 7.3 Final Regression

TC-113 was updated for the Manager default permissions introduced in the November 13 changes. Initial full-suite failures TC-118 and TC-119 exercised removed pause/resume operations; TC-124 also used the obsolete paused field. Tests were updated to use the current enabled/disabled behavior, including explicit synchronization in TC-124. All three passed individually and in the final full-suite run. No application code fix is claimed. TC-119 verifies missed library posts; missed Specific Date post behavior is not covered by that replacement.

The December 3 automated regression tests and evidence were committed in [`367a0a2`](https://github.com/gudino27/CTR-CRM_platform/commit/367a0a2ace33342bc3c6d9e3bd3ddffe5bf2ef49). The dependency lockfile and fresh-installation verification were committed in [`2598d50`](https://github.com/gudino27/CTR-CRM_platform/commit/2598d50806520f3f2cd51b88ab2592ed02e0dfb6). All 114 tests also passed after the dependency update. Rerun after code or dependency changes.

---

## 8. Results and Inventory

### 8.1 Recorded Automated Results

| Date / run | Executed | Passed | Failed | Skipped | TODO |
| --- | --- | --- | --- | --- | --- |
| Nov 9 — historical backend suite | 107 | 107 | 0 | 0 | 0 |
| Dec 3 — seven new regression tests | 7 | 7 | 0 | 0 | 0 |
| Dec 3 — initial complete suite | 114 | 111 | 3 | 0 | 0 |
| Dec 3 — final complete suite | 114 | 114 | 0 | 0 | 0 |

| Category | Passed | Failed |
| --- | --- | --- |
| Date and Time Testing | 10 | 0 |
| Scheduling and Rotation Testing | 13 | 0 |
| Image Validation Testing | 11 | 0 |
| Image Metadata Testing | 11 | 0 |
| Google Calendar Event Testing | 7 | 0 |
| Google Authentication Testing | 6 | 0 |
| Post Dispatching and Payload Testing | 10 | 0 |
| Database Testing | 5 | 0 |
| Post Management API Validation | 8 | 0 |
| Post Management Operations | 9 | 0 |
| Additional Security and Integration Test Cases | 17 | 0 |
| Final Automated Regression Cases | 7 | 0 |
| **Total** | 114 | 0 |

Final automated pass rate: **100% (114/114)**. [Final regression console screenshot](evidence/sprint6_final_regression_results.png) (Dec 3, supplied by tester). Previous evidence: [final_test_results_1.png](evidence/final_test_results_1.png) and [final_test_results_2.png](evidence/final_test_results_2.png) (Nov 9).

### 8.2 Complete Test Case Inventory — December 4, 2026

| Group | Pass | Partial | Blocked | Pending | Total |
| --- | --- | --- | --- | --- | --- |
| Current automated TC-001–090, TC-112–128, seven A-cases | 114 | 0 | 0 | 0 | 114 |
| Historical/reported frontend TC-091–105 | 15 | 0 | 0 | 0 | 15 |
| External/acceptance TC-106–111 | 5 | 0 | 0 | 1 | 6 |
| Final-release TC-129–137 (manual / external) | 9 | 0 | 0 | 0 | 9 |
| **Total** | 143 | 0 | 0 | 1 | 144 |

The December 3 local automated suite passed 114/114, including the rerun after dependency remediation. The inventory includes 15 historical manual passes (including retired TC-102), four manual passes reported by Alice on December 3, and ten technical passes confirmed by Alice on December 4 based on Jaime’s verification. Current total: 143 recorded or reported passes, 0 Partial, 0 Blocked, 1 Pending (TC-111), out of 144 cases. The automated pass rate is 100%; the aggregate 99.31% is not a production acceptance rate. The 14 newly reported manual/technical results are not independently documented with case-level execution evidence; seven A-cases remain separate automated checks.

---

## 9. Completion Criteria

Critical tests must pass on the final code, current client requirements must have recorded results, high-severity issues must be resolved or accepted, external integrations and Workspace restrictions must be verified, and client acceptance documented. Unfinished cases remain explicitly open.

## 10. Conclusion

The December 3 local automated suite passed 114/114, including the rerun after dependency remediation. The inventory includes 15 historical manual passes (including retired TC-102), four manual passes reported by Alice on December 3, and ten technical passes confirmed by Alice on December 4 based on Jaime’s verification. Current total: 143 recorded or reported passes, 0 Partial, 0 Blocked, 1 Pending (TC-111), out of 144 cases. The automated pass rate is 100%; the aggregate 99.31% is not a production acceptance rate. The 14 newly reported manual/technical results are not independently documented with case-level execution evidence; seven A-cases remain separate automated checks.
