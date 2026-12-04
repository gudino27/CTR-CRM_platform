# Sprint 6 Report (November 1, 2026 – December 4, 2026)

**Project:** Conversations to Remember (CTR) Social Scheduler  
**Team:** Alice Hui and Jaime Gudino  
**Reporting status:** Draft for final submission; implementation, local testing evidence and tester-reported manual results reviewed through December 3, 2026.

## YouTube link of Sprint 6 Video (Make this video unlisted)

**Pending:** Insert the unlisted final demonstration video URL after recording and uploading it.

## What's New (User Facing)

- Compose now displays required fields, requires an image, includes post previews, and incorporates hashtags in the caption rather than a separate field.
- Media uploads are converted to JPEG, with image rotation, replacement, reuse, and a Recently Deleted area. Library and Archive image thumbnails now use the application's image endpoint.
- Platform schedules support repeating rules, blackout dates, and options to keep or move posts when posting days change. LinkedIn alternates Monday/Wednesday/Friday and Tuesday/Thursday weeks while maintaining its post type rotation.
- Specific Date and Holiday posts affect subsequent Blue/Purple color rotation. Calendar users can edit posts and choose how slot type changes affect future slots.
- Platforms can be enabled or disabled. Missed library posts automatically refill future matching slots when a platform is enabled again. The previous Pause and manual resume choices were removed.
- Two-way Google Calendar synchronization supports changes made to calendar events, including rescheduling and deleted-event handling.
- Notifications identify publishing failures, unconfirmed posts, and calendar conflicts. Authorized users can confirm or requeue unconfirmed posts.
- The Archive page supports managing older published posts, with confirmation required for permanent deletion.
- Google Workspace sign-in and role-based permissions support Super Admin, Admin, Manager, and Team Member accounts. Managers have all standard permissions by default except user management. Activity history records changes.

## Work Summary (Developer Facing)

During Sprint 6, Jaime developed the backend, scheduling and integration changes and associated application updates, while Alice focused on verification, regression testing, and testing documentation. The team implemented the remaining client-requested workflows using the existing React and Node.js architecture, added SQLite and MariaDB migration support, and separated authorization, calendar synchronization, dispatch, and archival logic into service modules. The initial December 3 regression run produced 111 passes and three failures because existing tests still referenced the discontinued pause/resume behavior. Alice updated TC-113 for current Manager permissions and revised TC-118, TC-119, and TC-124 to reflect platform enable/disable behavior. Seven additional automated regression tests covered simulated Workspace authorization, role permissions, LinkedIn scheduling across year boundaries, holiday color rotation, unconfirmed post notifications, archive behavior, and test dispatch isolation. After correcting the Node.js runtime to v24.23.0 and updating the tests, the full local suite passed 114 of 114 tests with no failures, cancellations, skips, or TODOs. The test plan, cases, log, and evidence were committed and pushed to GitHub. Fresh checkout installation, frontend build, local application startup and frontend checks succeeded. npm audit fix updated ten packages, reducing reported vulnerabilities from five to zero; all 114 tests passed again. On December 3, 2026, Alice reported that TC-130, TC-131, TC-132 and TC-137 passed manual functional verification. These four results are recorded as tester-reported passes; the specific test environment/build and individual execution screenshots were not identified in the confirmation. The production/deployed scope of these cases is not independently established. No additional live integration or client acceptance passes are inferred. The main remaining verification limitation is the client's actual external-service and deployment environment; passing local and mocked tests does not establish production readiness or client acceptance.

**Testing inventory:** 144 cases; 114 automated passes, 15 historical manual passes, four additional tester-reported manual passes (133 total), 3 Partial, 6 Blocked and 2 Pending. The automated pass rate is 100%; this is not a production acceptance rate.

Jaime reported on December 3 that the remaining project work was client submission and handoff documentation, subject to client feedback. Formal acceptance and individual external test results have not yet been confirmed.

## Unfinished Work

- Verify the designated Google test calendar and approved Google Drive access using authorized accounts, including token handling and media restoration.
- Verify the real n8n test workflow, publishing status callbacks, unconfirmed notifications, retries, and test/production isolation.
- Verify production Google Workspace sign-in, two-step protection, and role restrictions in the deployed environment.
- Record the environment/build and case-level evidence for the four tester-reported manual passes; repeat in the deployed environment if required.
- Confirm the client-approved archive policy and retention of historical Google Calendar events.
- Confirm the final hosting configuration, live deployment, formal client delivery, user training, and acceptance. These were not verified in the evidence reviewed for this report.
- README updated and fresh installation verified; complete technical handoff documentation, user manual, presentation, and unlisted demonstration video.

Because this is the final academic sprint, any unresolved deployment and acceptance items should be recorded in the handoff backlog with an owner, rather than assigned to a nonexistent subsequent course sprint. Issue status, acceptance checklists, and ownership must be confirmed by the team.

## Completed Issues/User Stories

- Client-requested features: Compose and media enhancements, recurring scheduling, blackout dates, two-way calendar synchronization, notifications, Archive, roles, and database support — [November 6 implementation](https://github.com/gudino27/CTR-CRM_platform/commit/c8e0eaba22cbdb487a5ffb3b2361afc63140c493).
- Google Workspace sign-in, Manager defaults, unconfirmed publishing, platform enable/disable, and LinkedIn alternating weeks — [November 13 implementation](https://github.com/gudino27/CTR-CRM_platform/commit/26fa7e762a7df852199186fa65c5210c8287ab62).
- Automated testing expansion and documentation — [November 9 local testing update](https://github.com/gudino27/CTR-CRM_platform/commit/8a356e2d5f0f6174fa0e4de1e22236621979abc2) and [November 17 documentation update](https://github.com/gudino27/CTR-CRM_platform/commit/4223c6850798f4cca3b668ede52cb6b9b3e895ce).
- Library and Archive thumbnail corrections — [November 20 bug fix](https://github.com/gudino27/CTR-CRM_platform/commit/9112daec92950aa66f75d6bb111cfa90a2a75ed5).
- Final automated regression testing and testing documentation — [December 3 local-date regression commit](https://github.com/gudino27/CTR-CRM_platform/commit/367a0a2ace33342bc3c6d9e3bd3ddffe5bf2ef49).

- Fresh installation, dependency remediation and README updates — [December 3 verification commit](https://github.com/gudino27/CTR-CRM_platform/commit/2598d50806520f3f2cd51b88ab2592ed02e0dfb6).
- Manual regression results reported for TC-130, TC-131, TC-132 and TC-137 (see Test Log; environment/build not confirmed).

## Incomplete Issues/User Stories

Sprint 6 issue URLs were not located during repository review. The following unresolved items are tracked in the [Test Log](https://github.com/gudino27/CTR-CRM_platform/blob/main/testing/Test_Log.md); add corresponding issue URLs once confirmed or created by the team.

| Outstanding work | Tracking | Reason |
| Archive policy and historical events | TC-135 | Client policy and actual historical Calendar retention need confirmation. |
| Final deployment, training, and acceptance | TC-111; handoff | Formal client delivery and acceptance evidence was not available during review. |

## Code Files for Review

Selected files actively changed during Sprint 6:

### Frontend

- [Composer.jsx](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/client/src/pages/Composer.jsx)
- [Calendar.jsx](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/client/src/pages/Calendar.jsx)
- [Library.jsx](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/client/src/pages/Library.jsx)
- [Platforms.jsx](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/client/src/pages/Platforms.jsx)
- [SignIn.jsx](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/client/src/pages/SignIn.jsx)
- [Media.jsx](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/client/src/pages/Media.jsx)
- [Archive.jsx](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/client/src/pages/Archive.jsx)
- [Notifications.jsx](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/client/src/pages/Notifications.jsx)

### Backend

- [projection.js](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/server/src/services/projection.js)
- [sync.js](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/server/src/services/sync.js)
- [calendarPull.js](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/server/src/services/calendarPull.js)
- [permissions.js](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/server/src/services/permissions.js)
- [auth.js](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/server/src/services/auth.js)
- [dispatch.js](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/server/src/services/dispatch.js)
- [notifications.js](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/server/src/services/notifications.js)
- [archive.js](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/server/src/services/archive.js)
- [seed.js](https://github.com/gudino27/CTR-CRM_platform/blob/main/scheduler/server/src/db/seed.js)

### Automated Tests and Evidence

- [finalRegression.test.js](https://github.com/gudino27/CTR-CRM_platform/blob/367a0a2ace33342bc3c6d9e3bd3ddffe5bf2ef49/scheduler/server/test/integration/finalRegression.test.js)
- [permissions.test.js](https://github.com/gudino27/CTR-CRM_platform/blob/367a0a2ace33342bc3c6d9e3bd3ddffe5bf2ef49/scheduler/server/test/unit/permissions.test.js)
- [pauseResume.test.js](https://github.com/gudino27/CTR-CRM_platform/blob/367a0a2ace33342bc3c6d9e3bd3ddffe5bf2ef49/scheduler/server/test/integration/pauseResume.test.js)
- [missedPosts.test.js](https://github.com/gudino27/CTR-CRM_platform/blob/367a0a2ace33342bc3c6d9e3bd3ddffe5bf2ef49/scheduler/server/test/integration/missedPosts.test.js)
- [calendarSync.test.js](https://github.com/gudino27/CTR-CRM_platform/blob/367a0a2ace33342bc3c6d9e3bd3ddffe5bf2ef49/scheduler/server/test/integration/calendarSync.test.js)
- [Test Plan](https://github.com/gudino27/CTR-CRM_platform/blob/main/testing/Test_Plan.md), [Test Cases](https://github.com/gudino27/CTR-CRM_platform/blob/main/testing/Test_Cases.md), and [Test Log](https://github.com/gudino27/CTR-CRM_platform/blob/main/testing/Test_Log.md).
- [Final regression screenshot](https://github.com/gudino27/CTR-CRM_platform/blob/367a0a2ace33342bc3c6d9e3bd3ddffe5bf2ef49/testing/evidence/sprint6_final_regression_results.png).

## Retrospective Summary

Here's what went well:

- Client feedback guided the transition to a more suitable scheduling workflow and clearer user permissions.
- The existing modular architecture supported the addition of authentication, notifications, archival, and scheduling functionality.
- Automated testing identified outdated expectations after the pause/resume feature changed, allowing the tests to be corrected without weakening the current scheduling checks.
- The final local automated suite increased from 107 to 114 tests, with a 100% pass rate.
- Testing evidence and documentation were organized in the repository, separating verified automated results from historical and newly reported manual results and open external checks.

Here's what we'd like to improve:

- Update automated tests and requirement traceability at the same time as changes to client requirements and APIs.
- Confirm compatible runtimes and access to test accounts early in development.
- Track sprint work using linked GitHub issues, milestones, pull requests, and acceptance criteria so contributions and completion are easier to verify.
- Capture live integration evidence, client feedback, and deployment and training records throughout the sprint rather than at the end.

Here are changes we plan to implement in the next sprint:

This is the final academic sprint. The following are proposed final-submission and client-handoff actions, not a planned additional course sprint:

- Complete the remaining deployed and external verification with authorized test accounts.
- Finish technical handoff and user documentation; installation instructions have been locally verified.
- Confirm deployment, client training, and formal acceptance, or document explicitly accepted limitations.
- Complete the presentation, demonstration recording, and final submission.


