# CTR Social Scheduler — Test Plan

**Project:** Conversations to Remember (CTR) Social Scheduler  
**Document Type:** Software Test Plan  
**Prepared Date:** November 9, 2026  
**Last Reviewed:** December 4, 2026  
**Testing Environment:** Local Development and Test Environments  
**Testing Framework:** Node.js Built-in Test Runner  
**Document Status:** Technical cases passed (automated or reported); client acceptance pending

---

## 1. Introduction

### 1.1 Purpose

This document defines the testing strategy, scope, methods, environment and completion criteria for the CTR Social Scheduler. Testing verifies requirements, data integrity, handling of invalid inputs and reliable scheduling and management before final deployment.

### 1.2 Project Overview

The web application helps Conversations to Remember manage Facebook, Instagram and LinkedIn content. It supports post creation, media management, recurring schedules, content rotation, Google Calendar synchronization and n8n publishing integration. Testing covers its web frontend, Node.js backend, database and external services.

## 2. Testing Objectives

1. Verify implemented features against requirements.
2. Confirm dates, times, recurring posting sequences and color rotation.
3. Validate creation, editing, scheduling, status changes, requeue and deletion.
4. Verify platform-specific image validation.
5. Verify persistence and referential integrity.
6. Confirm n8n publishing payloads and callback handling.
7. Verify Calendar and Drive integrations in an authorized test environment.
8. Validate authentication and role-based restrictions.
9. Identify and document defects before delivery.
10. Confirm client-requested functionality and record acceptance or exceptions.

## 3. Scope of Testing

### 3.1 Backend Functionality

| Component | Testing Scope |
|---|---|
| Date and Time | Date validation, time zones, daylight-saving time |
| Scheduling | Recurring slots, posting days and times, post type/color rotation, platform on/off and missed library posts |
| Post Management | Creation, editing, deletion, status updates, requeuing |
| Image Validation | Format, dimensions, file size, aspect ratio |
| Image Metadata | Header identification and metadata extraction |
| Database | Initialization, migrations, persistence, constraints |
| Google Calendar | Event formatting, creation, update, removal, two-way synchronization |
| Google Authentication | OAuth2 setup; mocked Google Workspace identity and authorized user policy |
| Publishing | Webhook routing, payload validation, callbacks, failure/retry, unconfirmed alerts and dry-run |
| API Endpoints | Input validation, HTTP responses, authorization, error handling |
| Archive / Activity | Archive lifecycle, guarded permanent deletion, audit and notifications |

### 3.2 Frontend Functionality

| Feature | Testing Scope |
|---|---|
| Compose | Required caption/image, optional alt text, library vs fixed-date, preview |
| Library | Waiting/scheduled/failed/unconfirmed posts, edits, failed-post requeue and confirmation |
| Calendar | Monthly view, platform, empty/fixed/locked slots, type/color rotation and holiday insertion |
| Inventory | Platform/type/color coverage, monthly counts and near-term gaps |
| Media | JPEG conversion, upload/preview, rotate, metadata, deletion, restoration and permissions |
| Platforms | Weekday/time rules, LinkedIn alternate weeks, post types, Calendar colors and on/off |
| Users | Admin/Manager/Team Member controls and allowed user management |
| Permissions | Super Admin access and enforcement |
| Activity | Auditable changes and restricted visibility |
| Archive | Published-post retention and client-approved archival behavior |
| Notifications | Failed/not-confirmed alerts and resolution |
| Sign-in | Test account picker; production Google Workspace sign-in when configured |

Earlier manual TC-091–105 were reported as passes. TC-102 (pause UI) is retained as historical evidence only. The client removed pause/resume and manual missed-post choices; current backend TC-118/119 now verify on/off and automatic reassignment. The current Calendar interface is monthly rather than the earlier Queue/Schedule design. TC-129–137 cover manual and deployed verification; four manual passes and five teammate-reported technical passes are recorded. Their seven automated counterparts do not replace production checks.

### 3.3 External Integrations

- Google Calendar: event creation, modification, removal, two-way sync and preservation of historical events.
- Google Drive: image upload, stored links, retrieval and approved staff access.
- n8n: publishing requests, payloads, status callbacks, unconfirmed alerts and retry.
- Database: persistent data storage and retrieval; production configuration verification.

Use designated test resources before production deployment.

### 3.4 Testing Limitations

The final local suite does not establish actual Facebook/Instagram/LinkedIn publishing, live Google Workspace identity/2-step protection, actual Calendar and Drive access, real n8n callbacks, deployed test/production isolation, the deployed environment of the reported manual regression, production hosting, archive policy or formal client acceptance. These are distinct from the December 4 teammate-confirmed technical results; only TC-111 remains pending. Formal performance, accessibility, cross-browser and security audits are not implied.

## 4. Testing Strategy and Methodology

### 4.1 Unit Testing

Verify individual functions independently: date/time conversion, scheduling, color and post type rotations, image validation/metadata, webhook payload construction and permissions. Use `node --test` in `scheduler/server/test/unit/`.

### 4.2 Integration Testing

Verify API requests, isolated SQLite database operations, post creation and scheduling, migrations, status changes, requeue, Calendar synchronization, media handling, authentication and archive. Local tests use in-memory or temporary databases and controlled mocks. External tests use authorized test resources. Location: `scheduler/server/test/integration/`.

### 4.3 Functional Testing

Repeat current browser workflows for creating posts, uploading media, adding to Library, scheduling Specific Date posts, editing scheduled posts, changing platform settings, resolving conflicts, handling failed/completed posts, form validation and role restrictions. Record the actual result, date, build, role and evidence.

### 4.4 End-to-End Testing

1. Create a social media post.
2. Select platform, post type and color.
3. Upload or select an image.
4. Save the post.
5. Assign the scheduled slot.
6. Verify its actual Google test Calendar event.
7. Trigger dispatch through the approved test workflow.
8. Receive and process the status callback.
9. Verify the final application and external-service status.

The full external workflow is recorded as a teammate-reported pass as of December 4. Execute only with authorized test configuration.

### 4.5 User Acceptance Testing

CTR stakeholders review ease of post creation and scheduling, posting accuracy, media management, role restrictions, Calendar usability, holiday workflows and overall efficiency. Record approval, exceptions and limitations.

### 4.6 Regression Testing

Rerun the complete automated suite after significant changes and repeat relevant manual workflows. The December 3 local regression added seven A-cases and updated outdated TC-113, TC-118, TC-119 and TC-124. The final run passed 114/114. Deployed regression and external verification remain distinct; rerun after any code change or before claiming the result for a different revision.

## 5. Test Environment

### 5.1 Development Environment

| Component | Configuration |
|---|---|
| Operating System | macOS |
| Programming Language | JavaScript |
| Runtime | Node.js 24.23.0 (Dec 3); 24.8.0 (Nov 9); project minimum 22.13 |
| Backend Framework | Express.js |
| Testing Framework | Node.js Built-in Test Runner |
| Database | SQLite |
| Application Architecture | Client/Server |
| Development Tool | Visual Studio Code |
| Version Control | Git / GitHub |

### 5.2 Automated Test Execution

Run from `scheduler/`:

```bash
npm ci
npm test
```

For the seven new checks only:

```bash
node --test server/test/integration/finalRegression.test.js
```

The full command invokes the server workspace's Node.js test runner. Record date, tested commit/build, output, pass/fail/skip/TODO counts and evidence. Do not record unexecuted cases as passed.

### 5.3 Database Testing Environment

Use in-memory SQLite (`:memory:`), temporary SQLite files and synthetic records. Do not modify client production data. MariaDB support exists; a MariaDB regression run is not evidenced by the December 3 SQLite run.

### 5.4 External Integration Environment

Use authorized test calendars, Drive folders, accounts and n8n workflows. Verify `TEST_MODE`, `TEST_CALENDAR_ID`, test webhook destination and credentials on the running server. `DRY_RUN` prevents dispatcher network sends but does not automatically disable Calendar synchronization. Do not infer safe external configuration from a banner.

## 6. Test Data Management

### 6.1 Test Data

Use synthetic captions, test images, dummy platforms, sample dates/post types/colors, temporary database records and simulated publishing statuses.

### 6.2 Data Protection

1. Use synthetic records for automated tests.
2. Avoid production databases.
3. Use designated test calendars and webhook endpoints.
4. Do not commit credentials, tokens or confidential client information.
5. Remove temporary resources when no longer needed.
6. Obtain appropriate authorization before external tests.

## 7. Test Case Organization

Test IDs follow `TC-XXX`; A-suffix IDs identify the new local automated counterparts to deployed checks. Each case records its description, preconditions, steps, expected result, actual result, status and evidence. Statuses are Pass, Fail, Partial, Blocked, Pending, TODO and Retired (see Test_Cases.md).

### 7.1 Test Case Categories

| Test IDs | Category |
|---|---|
| TC-001–010 | Date and Time |
| TC-011–023 | Scheduling and Rotation |
| TC-024–034 | Image Validation |
| TC-035–045 | Image Metadata |
| TC-046–052 | Google Calendar Events |
| TC-053–058 | Google Authentication |
| TC-059–068 | Post Dispatching |
| TC-069–073 | Database Operations |
| TC-074–081 | Post API Validation |
| TC-082–090 | Post Management Integration |
| TC-091–105 | Historical Manual Frontend Testing |
| TC-106–111 | External Integration and Acceptance |
| TC-112–128 | Additional Security and Integration |
| TC-129–137 | Final-Release Manual Functional, Integration and Deployment Regression |
| TC-129A, TC-130A, TC-131A, TC-132A, TC-133A, TC-135A, TC-136A | Seven new local automated regression cases |

Detailed procedures and actual results are maintained in [Test_Cases.md](Test_Cases.md) and [Test_Log.md](Test_Log.md).

## 8. Client Requirement Verification

| Requirement | Tests | Current verification / remaining work |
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

All documented technical cases are now passed (automated or reported); client acceptance remains pending. Additional acceptance tests may be added if the client requests changes.
## 9. Test Execution Procedure

### Step 1: Prepare the Environment

Confirm version and Git commit, dependencies, test configuration, synthetic data and safe service destinations.

### Step 2: Execute Automated Tests

Run `npm test`; review failures and pending tests. Keep the console output.

### Step 3: Analyze Failures

Review errors; identify environment, test-code or application cause; track confirmed defects; coordinate corrections; rerun affected tests. Do not weaken valid assertions just to obtain a pass.

### Step 4: Perform Manual Testing

Execute current frontend and role workflows. Record expected/actual results, build, screenshots and status.

### Step 5: Perform Integration Testing

Verify external connections, payloads, callbacks and synchronization using approved test services.

### Step 6: Conduct Regression Testing

Rerun automated tests and relevant user workflows after changes. Verify the release revision and record any limitations.

### Step 7: Finalize Results

Update the test log and test cases, summarize remaining defects or blockers, record evidence and prepare the final report.

## 10. Defect Management

### 10.1 Defect Severity

| Severity | Description |
|---|---|
| Critical | Prevents core operation or risks serious data loss |
| High | Major feature fails or produces incorrect results |
| Medium | Feature works incorrectly but has a workaround |
| Low | Minor visual, usability or noncritical issue |

### 10.2 Defect Reporting

Record ID, related test, description, reproduction steps, expected/actual behavior, severity, evidence and resolution. Record confirmed defects in `testing/Bug_Report.md` or linked GitHub issues. Distinguish environment/setup and obsolete test assumptions from confirmed application defects.

## 11. Entry and Exit Criteria

### 11.1 Entry Criteria

Relevant functionality is available in the local/test environment; dependencies installed; test data and safe configuration prepared; expected behavior defined; production resources protected. Defer incomplete features as planned cases.

### 11.2 Exit Criteria

1. Execute critical planned tests.
2. Pass automated tests on the final application revision.
3. Resolve or explicitly accept critical/high-severity defects.
4. Verify core user workflows.
5. Verify external integrations in an authorized environment.
6. Verify or explicitly document outstanding client requirements.
7. Complete regression testing and record evidence.
8. Document client acceptance or accepted exceptions.

The local automated suite criterion is met for the December 3 tested working tree; technical cases have been reported passed as of December 4. Formal client acceptance remains open; retain the manual evidence/build details when available.

## 12. Testing Schedule

| Target Date | Planned Activity / Recorded Progress |
|---|---|
| November 9, 2026 | Initial backend unit and integration tests; 107 passed |
| November 10–19 | Test preparation, functional testing and issue tracking; Nov 16 guided browser checks |
| November 20 | Prepare preliminary testing results for poster review |
| November 23–30 | Continue integration testing and verify client-requested changes |
| November 30 | Poster printing submission (original target) |
| December 1–4 | Remaining tests, regression and documentation; Dec 3 final automated run 114/114 |
| December 4 | Final project completion deadline (original plan) |
| December 8 | Final showcase (original plan) |

The original planned dates are retained; completion of activities other than the recorded test runs is not asserted.

## 13. Roles and Responsibilities

| Responsibility | Assigned To |
|---|---|
| Develop and maintain automated tests | Project team (Jaime / Alice) |
| Execute automated backend tests | Project team with local or server access |
| Perform frontend and role tests | Alice / project team |
| Verify Google Calendar, Drive, n8n and server configuration | Jaime, with client credentials when required |
| Investigate and fix software defects | Development team |
| Verify corrected defects | Project team |
| Client acceptance and deployment/archiving approval | Robert, Ilana and CTR stakeholders |
| Maintain test plan/cases/log and final report | Alice / project team |
| Complete final deployed regression | Project team |

Coordinate changes to avoid conflicts in the shared repository.

## 14. Testing Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Unfinished features | Prepare tests; defer and document execution |
| Uncommitted development changes | Record tested revision; coordinate and rerun after changes |
| External service access | Use approved test resources and record Blocked cases |
| Accidental production changes | Isolate test data; verify destinations and dry-run settings |
| Schedule changes affecting tests | Rerun scheduling and regression checks |
| Limited time before submission | Prioritize core workflows and high-risk functions |
| Unresolved client decisions | Track pending cases and accepted limitations separately |

## 15. Testing Deliverables

| Artifact | Purpose |
|---|---|
| `Test_Plan.md` | Strategy, scope and execution process |
| `Test_Cases.md` | Test cases, expected results and status |
| `Test_Log.md` | Actual results, execution history and blockers |
| Bug reports / issue tracker entries | Confirmed defects and resolutions |
| `evidence/` | Console screenshots and supporting records |
| Automated test files | Executable backend cases, including `finalRegression.test.js` |

These artifacts support the Testing section of the final capstone report and verification evidence.

## 16. Current Testing Status (December 4, 2026)

### 16.1 Recorded Automated Runs

| Date / run | Executed | Passed | Failed | Skipped | TODO |
| --- | --- | --- | --- | --- | --- |
| Nov 9 — historical backend suite | 107 | 107 | 0 | 0 | 0 |
| Dec 3 — seven new regression tests | 7 | 7 | 0 | 0 | 0 |
| Dec 3 — initial complete suite | 114 | 111 | 3 | 0 | 0 |
| Dec 3 — final complete suite | 114 | 114 | 0 | 0 | 0 |

**Final local automated pass rate:** 100% (114/114); zero failures, cancellations, skipped or TODO.

Fresh installation, build, startup and frontend smoke checks were successful. npm audit fix updated ten packages and reduced reported vulnerabilities from five to zero; all 114 tests passed after the update. See [Test_Log.md](Test_Log.md), Section 7.5.

TC-113 was updated for the Manager default permissions introduced in the November 13 changes. Initial full-suite failures TC-118 and TC-119 exercised removed pause/resume operations; TC-124 also used the obsolete paused field. Tests were updated to use the current enabled/disabled behavior, including explicit synchronization in TC-124. All three passed individually and in the final full-suite run. No application code fix is claimed. TC-119 verifies missed library posts; missed Specific Date post behavior is not covered by that replacement.

The December 3 automated regression tests and evidence were committed in [`367a0a2`](https://github.com/gudino27/CTR-CRM_platform/commit/367a0a2ace33342bc3c6d9e3bd3ddffe5bf2ef49). The dependency lockfile and fresh-installation verification were committed in [`2598d50`](https://github.com/gudino27/CTR-CRM_platform/commit/2598d50806520f3f2cd51b88ab2592ed02e0dfb6). All 114 tests also passed after the dependency update. Rerun after code or dependency changes.

[Final regression console screenshot](evidence/sprint6_final_regression_results.png) (Dec 3, supplied by tester). Previous evidence: [final_test_results_1.png](evidence/final_test_results_1.png) and [final_test_results_2.png](evidence/final_test_results_2.png) (Nov 9).

### 16.2 Manual Results and External Limitations

The tester previously reported 15 frontend passes, including retired pause UI TC-102. November 16 browser observations confirmed fixed-date posting within the Scheduler, media preview and selected role restrictions; the Drive direct link requested access. The seven new A-cases passed locally. On December 3, 2026, Alice reported that TC-130, TC-131, TC-132 and TC-137 passed manual functional verification. These four results are recorded as tester-reported passes; the specific test environment/build and individual execution screenshots were not identified in the confirmation. The production/deployed scope of these cases is not independently established. On December 4, 2026, Alice confirmed that Jaime had verified the ten previously open technical cases (TC-106–110, TC-129, TC-133–136) and that their expected results were met. These are recorded as teammate-reported passes, superseding the earlier partial, blocked and pending technical statuses. Individual execution logs, dates, build identifiers and external-service screenshots were not supplied with this confirmation. TC-111 (client acceptance) remains pending; product handoff and acceptance are scheduled for discussion on December 7, 2026.

| Group | Pass | Partial | Blocked | Pending | Total |
| --- | --- | --- | --- | --- | --- |
| Current automated TC-001–090, TC-112–128, seven A-cases | 114 | 0 | 0 | 0 | 114 |
| Historical/reported frontend TC-091–105 | 15 | 0 | 0 | 0 | 15 |
| External/acceptance TC-106–111 | 5 | 0 | 0 | 1 | 6 |
| Final-release TC-129–137 (manual / external) | 9 | 0 | 0 | 0 | 9 |
| **Total** | 143 | 0 | 0 | 1 | 144 |

The December 3 local automated suite passed 114/114, including the rerun after dependency remediation. The inventory includes 15 historical manual passes (including retired TC-102), four manual passes reported by Alice on December 3, and ten technical passes confirmed by Alice on December 4 based on Jaime’s verification. Current total: 143 recorded or reported passes, 0 Partial, 0 Blocked, 1 Pending (TC-111), out of 144 cases. The automated pass rate is 100%; the aggregate 99.31% is not a production acceptance rate. The 14 newly reported manual/technical results are not independently documented with case-level execution evidence; seven A-cases remain separate automated checks.

### 16.3 Remaining Product Handoff and Client Acceptance

| Outstanding item | Needed from | Tracking |
| --- | --- | --- |
| Transfer application, user manual and technical handoff guide; confirm operational ownership | Jaime / CTR | Product handoff |
| Record client feedback and formal approval or accepted limitations at the December 7 meeting | Robert, Ilana and CTR stakeholders | TC-111 |
| Retain available case-level evidence, environment and build details for reported technical results | Project team | Documentation |

### 16.4 Test and Production Separation

`TEST_MODE=true` should direct Calendar synchronization to `TEST_CALENDAR_ID` and publishing to the test webhook destination. `DRY_RUN=true` should record dispatcher activity without a network send. TC-136A verifies local routing and dry-run behavior; deployed isolation is recorded as a teammate-reported pass (TC-136) as of December 4. Production Workspace credentials, authorized domain/user list and safe hosting must be configured by authorized staff. Secrets and tokens must not enter GitHub.

---

## 17. Conclusion

The CTR Social Scheduler passed **114 of 114 local automated tests on December 3, 2026**. The earlier November 9 run passed 107 tests. The December 3 local automated suite passed 114/114, including the rerun after dependency remediation. The inventory includes 15 historical manual passes (including retired TC-102), four manual passes reported by Alice on December 3, and ten technical passes confirmed by Alice on December 4 based on Jaime’s verification. Current total: 143 recorded or reported passes, 0 Partial, 0 Blocked, 1 Pending (TC-111), out of 144 cases. The automated pass rate is 100%; the aggregate 99.31% is not a production acceptance rate. The 14 newly reported manual/technical results are not independently documented with case-level execution evidence; seven A-cases remain separate automated checks.
