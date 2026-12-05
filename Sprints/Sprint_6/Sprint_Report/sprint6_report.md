# Sprint 6 Report (November 1, 2026 – December 4, 2026)

**Project:** Conversations to Remember (CTR) Social Scheduler  
**Team:** Alice Hui and Jaime Gudino  
**Reporting status:** Draft for final submission; implementation, local testing evidence and tester-reported manual results reviewed through December 4, 2026; client handoff and acceptance pending.

## YouTube link of Sprint 6 Video (Make this video unlisted)

[youtube link](https://youtu.be/3h_5kCyMMTc) 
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

During Sprint 6, Jaime developed the backend, scheduling and integration changes and associated application updates, while Alice focused on verification, regression testing, and testing documentation. The team implemented the remaining client-requested workflows using the existing React and Node.js architecture, added SQLite and MariaDB migration support, and separated authorization, calendar synchronization, dispatch, and archival logic into service modules. The initial December 3 regression run produced 111 passes and three failures because existing tests still referenced the discontinued pause/resume behavior. Alice updated TC-113 for current Manager permissions and revised TC-118, TC-119, and TC-124 to reflect platform enable/disable behavior. Seven additional automated regression tests covered simulated Workspace authorization, role permissions, LinkedIn scheduling across year boundaries, holiday color rotation, unconfirmed post notifications, archive behavior, and test dispatch isolation. After correcting the Node.js runtime to v24.23.0 and updating the tests, the full local suite passed 114 of 114 tests with no failures, cancellations, skips, or TODOs. The test plan, cases, log, and evidence were committed and pushed to GitHub. Fresh checkout installation, frontend build, local application startup and frontend checks succeeded. npm audit fix updated ten packages, reducing reported vulnerabilities from five to zero; all 114 tests passed again. On December 3, 2026, Alice reported that TC-130, TC-131, TC-132 and TC-137 passed manual functional verification. These four results are recorded as tester-reported passes; the specific test environment/build and individual execution screenshots were not identified in the confirmation. The production/deployed scope of these cases is not independently established. On December 4, 2026, Alice confirmed that Jaime had verified the ten previously open technical cases (TC-106–110, TC-129, TC-133–136) and that their expected results were met. These are recorded as teammate-reported passes, superseding the earlier partial, blocked and pending technical statuses. Individual execution logs, dates, build identifiers and external-service screenshots were not supplied with this confirmation. TC-111 (client acceptance) remains pending; product handoff and acceptance are scheduled for discussion on December 7, 2026.

**Testing inventory:** The December 3 local automated suite passed 114/114, including the rerun after dependency remediation. The inventory includes 15 historical manual passes (including retired TC-102), four manual passes reported by Alice on December 3, and ten technical passes confirmed by Alice on December 4 based on Jaime’s verification. Current total: 143 recorded or reported passes, 0 Partial, 0 Blocked, 1 Pending (TC-111), out of 144 cases. The automated pass rate is 100%; the aggregate 99.31% is not a production acceptance rate. The 14 newly reported manual/technical results are not independently documented with case-level execution evidence; seven A-cases remain separate automated checks.

Jaime reported on December 3 that the remaining project work was client submission and handoff documentation, subject to client feedback. On December 4, Alice confirmed that Jaime had verified all remaining technical cases. Formal client acceptance remains pending.

## Unfinished Work

- Complete product delivery and transfer of operational responsibility to CTR, including the user manual and technical handoff guide assigned to Jaime.
- Conduct the scheduled December 7 client meeting; record final feedback, acceptance and any agreed limitations (TC-111).
- Retain available evidence and build/environment details for teammate-reported results. No further technical test case is currently open.
- Complete presentation, unlisted demonstration video and final academic submission.

Any new requests raised during handoff should be recorded with ownership. This is the final academic sprint.

## Completed Issues/User Stories

- Client-requested features: Compose and media enhancements, recurring scheduling, blackout dates, two-way calendar synchronization, notifications, Archive, roles, and database support — [November 6 implementation](https://github.com/gudino27/CTR-CRM_platform/commit/c8e0eaba22cbdb487a5ffb3b2361afc63140c493).
- Google Workspace sign-in, Manager defaults, unconfirmed publishing, platform enable/disable, and LinkedIn alternating weeks — [November 13 implementation](https://github.com/gudino27/CTR-CRM_platform/commit/26fa7e762a7df852199186fa65c5210c8287ab62).
- Automated testing expansion and documentation — [November 9 local testing update](https://github.com/gudino27/CTR-CRM_platform/commit/8a356e2d5f0f6174fa0e4de1e22236621979abc2) and [November 17 documentation update](https://github.com/gudino27/CTR-CRM_platform/commit/4223c6850798f4cca3b668ede52cb6b9b3e895ce).
- Library and Archive thumbnail corrections — [November 20 bug fix](https://github.com/gudino27/CTR-CRM_platform/commit/9112daec92950aa66f75d6bb111cfa90a2a75ed5).
- Final automated regression testing and testing documentation — [December 3 local-date regression commit](https://github.com/gudino27/CTR-CRM_platform/commit/367a0a2ace33342bc3c6d9e3bd3ddffe5bf2ef49).

- Fresh installation, dependency remediation and README updates — [December 3 verification commit](https://github.com/gudino27/CTR-CRM_platform/commit/2598d50806520f3f2cd51b88ab2592ed02e0dfb6).
- Manual regression results reported for TC-130, TC-131, TC-132 and TC-137 (see Test Log; environment/build not confirmed).

- Ten remaining technical cases confirmed passed on December 4 (TC-106–110, TC-129, TC-133–136); see Test Log.

## Incomplete Issues/User Stories

Sprint 6 issue URLs were not located during repository review. The following unresolved items are tracked in the [Test Log](https://github.com/gudino27/CTR-CRM_platform/blob/main/testing/Test_Log.md); add corresponding issue URLs once confirmed or created by the team.

| Outstanding work | Tracking | Reason |
|---|---|---|
| Product handoff and client acceptance | TC-111; handoff | Scheduled December 7 client meeting; formal approval not yet recorded. |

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
- Testing evidence and documentation were organized in the repository, separating verified automated results from historical and newly reported manual and technical results, with acceptance pending.

Here's what we'd like to improve:

- Update automated tests and requirement traceability at the same time as changes to client requirements and APIs.
- Confirm compatible runtimes and access to test accounts early in development.
- Track sprint work using linked GitHub issues, milestones, pull requests, and acceptance criteria so contributions and completion are easier to verify.
- Capture live integration evidence, client feedback, and deployment and training records throughout the sprint rather than at the end.

Here are changes we plan to implement in the next sprint:

This is the final academic sprint. The following are proposed final-submission and client-handoff actions, not a planned additional course sprint:

- Preserve the available technical verification evidence and transfer operational ownership.
- Finish technical handoff and user documentation; installation instructions have been locally verified.
- Complete product handoff, document client training where applicable, and obtain formal acceptance or record explicitly accepted limitations.
- Complete the presentation, demonstration recording, and final submission.


