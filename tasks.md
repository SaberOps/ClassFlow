# V1 Audit and Implementation Tasks

Legend: `[ ]` not started · `[-]` in progress · `[x]` implemented and verified.

## Discovery and project setup
- [x] Confirm repository identity, frameworks, database, migrations, and existing worktree changes from README and repository tree.
- [x] Read the root `AGENTS.md` instructions and existing `tasks.md`; preserve the existing audit and worktree changes.
- [x] Install/configure Graphify for Codex and build a local code graph (2,140 nodes / 6,275 edges). SQL graph extraction is incomplete without Graphify's optional `sql` extra; community naming fell back because its optional Claude CLI provider is not authenticated.
- [-] Create V1 requirements matrix in `docs/USER_STORIES_V1.md`; use supplied acceptance criteria as source of truth.
- [x] Add persistent project instructions in `AGENTS.md`.
- [-] Baseline all 37 V1 stories across UI, API, persistence, authorization, validation, error handling, and tests.
- [x] Fix committed frontend route/feed files that prevented Angular compilation (restored the prior valid Angular sources).
- [x] Restore the student portal Java controller/service split after finding Angular routing code and a duplicate controller under the service path.
- [-] Repair and complete US47 admin announcement frontend CRUD and backend endpoints; admin-role API access now has a targeted passing 403 test; verify audience rules, persistence, and full CRUD behavior.
- [x] Align the course-task entity's `due_at` mapping with the NOT NULL migration.
- [-] Repair stale backend authentication test constructor and finish test execution; app-context test needs a reachable MySQL database.

## V1 user story audit and implementation
- [-] US01 login: BCrypt-based authentication and generic 401 detail are covered by code and HTTP/MySQL tests, including same error for invalid password and unknown email; Angular routes successful users by role. Browser login and role landing checks remain unavailable without Chrome.
- [-] US02 role sessions: 30-minute server inactivity setting and role-specific routes/guards exist. MariaDB-backed HTTP test now checks all six cross-role API combinations (student/teacher/admin each denied from the other two role APIs); student/teacher/admin guard specs added. Browser assertions and actual inactivity expiry still need runtime verification.
- [x] US03 Logout: database-backed HTTP test logs in, confirms `/api/auth/me`, logs out, asserts the same session is invalidated, then verifies protected API access returns 401. Angular service spec covers CSRF-before-logout request order (bundles; cannot execute without Chrome).
- [-] US04 Password reset: hashed 32-byte secure token, 15-minute expiration, prior-token invalidation, neutral known/unknown confirmation, and tests for expiry/consumption/replay/API neutrality (6 targeted tests pass). Live SMTP delivery/reset remains pending.
- [-] US05 Temporary password: server filter requires first-login change, login redirects to role-specific change screen, and both screens enforce displayed 10–72 character upper/lower/digit rules. Student guard now also redirects temporary-password students to the change screen and prevents returning after the change; added guard tests. Browser test execution is still blocked by missing Chrome.
- [x] US06 Login lockout: configuration exposes a five-attempt threshold and 15-minute duration via environment-overridable settings; Spring rejects locked accounts and automatically accepts them after expiry. All failures, including unknown and already-locked accounts, are journaled. Unit and database-backed HTTP persistence tests pass.
- [-] US09 Add student: class setup and student creation now generate a random 16-character password, store only its hash, force first-login change, and reveal it once to the admin; institutional-email domain is configurable and enforced for create/update; tests cover creation, reset, non-disclosure, and off-domain rejection. Full backend suite passes 135 tests; browser workflow remains unverified.
- [-] US10 Add teacher: backend service/controller/persistence coverage passes (9 targeted tests), including BCrypt verification and role authorization; Angular production build passes. Authenticated browser flow remains unverified because Chrome is unavailable.
- [-] US11 account lifecycle: edit, deactivate/reactivate, and soft-delete logic and confirmation UI are present. Service tests pass (13); MariaDB test proves deleted user rows remain and active lookup hides them. Authenticated UI, linked historical records, and integrated login rejection remain to verify.
- [-] US12 Programs/classes/student assignment: added confirmed student transfer, persisted class-based enrollment provenance, and reconciliation that preserves individual enrollments; backend suite (135 tests) and migration V13 pass. Browser confirmation and existing class data still need review.
- [-] US13 Assign teachers to classes: course assignments connect a teacher to one or more classes and surface in the teacher course workspace; verify authorization and integrated display.
- [-] US14 Course catalog/enrollment: class assignment auto-enrolls current/future students; added an individual enrollment admin API and form with duplicate-safe persistence; catalog create/edit/deactivate and empty-course behavior still need audit.
- [-] US20 Course content publish: text/file/link, size/type and owner validation covered by targeted tests; immediate enrolled-student view is in place. Authenticated UI flow remains to verify.
- [-] US19 View content: backend denies non-enrolled course/resource reads and returns publication-sorted resources; Angular detail renders content. Browser verification remains pending.
- [-] US18 My courses: backend tests verify current-student enrollment query and teacher/course fields; added UI rendering/link spec, awaits browser runner.
- [-] US22 Download course documents: MariaDB tests cover enrolled allow, non-enrolled deny, original filename, deactivated/deleted accounts and reused email; actual browser download remains pending.
- [-] US21 Edit/delete content: teacher ownership checks, update timestamp, and UI delete confirmation exist; authenticated UI test remains pending.
- [-] US26 Assignments: teacher-owned create/edit endpoints require title, course, deadline and maximum score; optional attachment must belong to the teacher. Student visibility is enrollment-scoped. Teacher service tests cover create requirements; attachment replacement and integrated visibility still need persistence/browser checks.
- [-] US27 Student assignments: enrollment-scoped query is ordered by deadline and derives TODO/submitted/graded/late states; service tests cover current-student scoping and statuses. Browser list test pending.
- [-] US28 Submissions: student form uses shared validated file upload and shows a receipt. Backend accepts only `/api/files/{id}` owned by the submitting student, rejects late submissions and permits replacement before deadline. Tests cover ownership, late rejection and replacement; browser verification pending.
- [-] US29 Teacher grading: teacher-owned detail returns enrolled roster including non-submitters; grades are limited to assignment maximum and optional feedback is persisted. Tests cover valid/invalid grades, ownership and missing roster; database-backed persistence/browser checks pending.
- [-] US30 Grade privacy: grades are queried for the current student and sorted by course then latest grade; service tests cover subject ordering. Database-backed isolation and browser verification pending.
- [-] US35 Attendance: teacher roster uses enrolled students; first save associates session/student/status and records a timestamp; service tests cover save and non-enrolled denial. Integrated persistence/browser checks remain.
- [-] US36 Attendance correction: owner-scoped session access; correction preserves original recorded time and sets an updated timestamp. Service tests cover correction and foreign-session denial.
- [-] US37 Student attendance: current-student query returns course/date/status history and per-course counts; tests cover current-student query, history values, summary calculation and empty course. Authenticated browser privacy check remains.
- [-] US41 Timetable admin CRUD: create/update/cancel endpoints use required course/class/teacher/time/room, reject class/teacher/room overlaps and invalid ranges, and issue schedule notifications. Existing tests cover conflicts and validation; update/cancel persistence and recipient delivery need integration evidence.
- [-] US42 Student timetable: class-scoped weekly/range queries return course, room and teacher; service tests cover date windows and duplicate enrollment rows. Browser week view remains pending.
- [-] US43 Teacher timetable: teacher-scoped weekly/range query covers all assigned sessions; service test covers the date window. Browser and role-denial checks remain pending.
- [-] US47 Announcements: admin CRUD supports all/program/class targets, validates target existence, and is admin-authorized (non-admin 403 test). Full CRUD persistence and recipient visibility still need database/browser verification.
- [-] US48 Notifications generation: scheduler produces deadline (24h default; configurable), announcement, course-content and schedule-change events with idempotency keys; new unit test checks all event queries and configured horizon. Recipient rows and duplicate behavior need database-backed verification.
- [-] US49 Notification center: current-user unread count, read/read-all and descending timestamp order; new service tests verify user-scoped count/read mutations. Browser state and database-isolation checks remain.
- [-] US52 Admin request documents: added admin-authorized list/create/update/delete API, file-owner validation, optional file replacement and a responsive admin management screen. Test and browser verification intentionally left for the user.
- [-] US53 Student request documents: corrected the student page to use the request-document API rather than the course-resource feed; it now shows descriptions and downloads original filenames. Test and browser verification intentionally left for the user.
- [ ] US56 Own profile: role-relevant identity, class/program/subjects, own-data access.
- [ ] US57 Profile edits: permitted fields, immutable identity server-side, field/file validation and persistence.
- [ ] US58 Teacher contacts: only teachers associated through student's courses, name/email/subjects.
- [ ] US61 Responsive 360px+: navigation, forms, tables, timetable, alerts, submissions and profile usability.

## Cross-cutting verification
- [ ] Review authentication, role access, ownership, student data privacy, validation, safe errors, file access and database constraints.
- [ ] Add/fix backend unit and integration tests for audited workflows.
- [ ] Add/fix frontend tests for routes, forms, error states and workflows.
- [ ] Run database migration validation and check existing data compatibility.
- [ ] Run backend tests/build, frontend tests/build/lint/type checks where configured; record actual outcomes.
- [ ] Verify core integration workflows and 360px responsive behavior where environment supports it.
- [-] Reassess each V1 criterion, update story statuses/evidence in `docs/USER_STORIES_V1.md` and this file.
- [-] Audit the six V2 engaged stories in `docs/USER_STORIES_V2.md`; report remaining issues and verified completion rate separately from V1.

## Current verification checkpoint (2026-11-29)
- [x] Angular production build: passed; Angular reports component-style budget warnings (no build errors).
- [ ] Angular unit tests: Karma bundling succeeded, but Chrome is absent at the configured path. An Edge headless fallback was also attempted; Edge failed to start under the runner because its GPU process exited in this environment. No frontend test cases were verified.
- [x] Backend tests: the checked-in wrapper failed before Maven startup (`icm` / `NullArray`), so the cached Maven distribution was run directly. With XAMPP MySQL available, all 74 tests passed (0 failures, 0 errors, 0 skipped).
- [x] US47 authorization gap: added class-level `@PreAuthorize("hasRole('ADMIN')")` to the admin announcement controller and a MockMvc check; targeted test passed (1 test, 0 failures/errors).
- [x] Local backend startup check: added the missing Actuator starter for the already-configured health endpoint, permitted the status-only health route, and made the local SMTP health check opt-in. With XAMPP MySQL running, Flyway validated/applied through V11; `/actuator/health` returned 200/UP, `/api/auth/csrf` returned 200, and unauthenticated `/api/auth/me` remained 401.
- [x] Re-run backend persistence/context tests with MySQL available; all passed. Frontend tests remain blocked because Chrome is absent and the Edge headless fallback cannot start in this environment.
- [ ] Audit all 37 stories end-to-end; current story statuses remain pending and none is considered complete solely from source presence or the passing frontend build.

## Verification checkpoint (2026-12-02)
- [x] Angular production build passed. It reports 11 component/global style budget warnings but no compile or bundle errors.
- [x] Backend Maven suite passed with XAMPP MySQL listening on port 3306: 74 tests passed, 0 failures, 0 errors, 0 skipped.
- [ ] Angular Karma unit tests: bundle generation succeeded, but execution was blocked because `C:\Program Files\Google\Chrome\Application\chrome.exe` is absent and no Chrome executable is configured.
- [ ] End-to-end browser, 360px responsive, and acceptance-criteria runtime verification remains pending.
- [ ] Verified completion result: no V1 story is marked `COMPLETE`; all 37 V1 stories still require criterion-by-criterion verification.
- [ ] The next audit priorities are US02/US03 role/session isolation, US05/US06 server-side enforcement, US13-US14 academic relationships/enrollment, and US20-US30 content/submission/grading workflows.

## Additional requested scope (outside the 37-story V1 matrix)
- [-] US45 day/week/month timetable views: integrated into student, teacher, and admin frontends; month data loads through the existing weekly APIs; today is highlighted. Angular production build passes. Manual browser review remains pending.
- [-] US44 one-off timetable changes and cancellations: admin updates affect a single session row; delete now marks that occurrence cancelled; immediate notifications target enrolled students in the affected class and the assigned teacher. `AdminTimetableServiceTest` and the full backend suite (111 tests) pass. Database-backed notification verification remains pending.

## V2 engaged story audit
- [-] US31 checkable course tasks: frontend/API/persistence and due-date display are present; targeted tests verify check, uncheck and enrollment isolation. Browser persistence/reload review remains pending.
- [-] US38 absence total/rate: calculation and summary UI are present; tests cover formula and no-record case; verify own-data authorization in an authenticated session.
- [-] US45 day/week/month timetable: integrated in all three role views; manual browser check pending.
- [-] US59 activity feed: announcements, upcoming timetable sessions and assignments are present; verify recipient isolation, links and ordering.
- [-] US44 one-off timetable changes: backend update/cancel and notifications have service tests; verify real notification persistence and unaffected recurring sessions.
- [-] US24 student-teacher mini-chat: course-scoped messaging UI/API is present; verify one-to-one authorization, read/new-message state and history persistence.

## Frontend visual renewal
- [x] Audit `.agents/skills/ui-ux` guidance and existing Angular role surfaces; graph and responsive baseline recorded.
- [x] Establish ClassFlow 2026 shared tokens and modernize authentication/admin visual surfaces.
- [x] Complete role shell and content-page visual consistency pass.
- [-] Responsive layouts and production build are implemented; browser verification at 1440px, 768px, 390px and 360px remains blocked by missing Chrome.
- [-] Refresh administration dashboard with a cinematic campus hero, responsive navigation cards for all available admin workflows, reduced-motion support, and self-hosted Onest typography; production build passes, browser rendering review pending.

## Brand assets
- [x] Replace the generic browser favicon with the ClassFlow SVG logo and update the document title/theme color.

## Verification checkpoint (2026-12-07)
- [x] Graphify queried for authentication, academic structure, coursework, attendance/timetable, and user-facing service dependencies before source inspection.
- [x] UI-UX Pro Max guidance read and queried for an education dashboard direction; applied accessible contrast, keyboard focus, reduced motion, and responsive layout recommendations.
- [x] Angular production build passed after the admin dashboard refresh; one existing login component stylesheet budget warning (9.68 kB versus 8 kB).
- [x] Backend Maven suite passed with local XAMPP MariaDB: 128 tests, 0 failures, 0 errors, 0 skipped. Flyway validated V13.
- [x] US04 targeted backend tests: 6 passed, including consumed-token replay rejection and neutral known/unknown controller response.
- [x] US05 first-login password policy aligned across teacher/student forms; teacher screen now blocks weak passwords before submission.
- [ ] Angular Karma bundled the tests but could not launch because `C:\Program Files\Google\Chrome\Application\chrome.exe` is absent. Logged-in browser acceptance remains unverified. XAMPP MariaDB was stopped after the backend suite.
- [x] US14 individual enrollment: added admin-authorized, duplicate-safe API, form, and service/controller/Angular request tests; backend suite and production build pass.
- [-] V1/V2 criterion audit remains incomplete: implementation presence and unit tests do not prove every listed acceptance clause. Continue feature-by-feature; do not mark stories complete until their criteria are evidenced.

## Verification checkpoint (2026-12-07, course and file-access audit)
- [x] Full backend Maven suite passed with local XAMPP MariaDB: 135 tests, 0 failures, 0 errors, 0 skipped; Flyway validated all 13 migrations.
- [x] Course-content and file-access coverage: targeted tests passed (18 total) for teacher ownership, enrolled-student visibility, resource ordering, original filenames, upload constraints, and deleted/disabled account file isolation.
- [x] Angular production build passed; login stylesheet is still over its configured component budget.
- [ ] Angular Karma bundles compiled, but no test assertions ran because Chrome is missing at `C:\Program Files\Google\Chrome\Application\chrome.exe`.
- [ ] Browser-based acceptance and 360px responsive verification remain pending.
- [x] Assignment workflow service coverage: student submission tests cover owned file acceptance, external/foreign file rejection, late refusal, and replacement; student assignment tests cover deadline-ordered status and current-student grades by subject; teacher assignment tests cover creation, roster omissions, ownership, score bounds and successful grade feedback.
- [x] Attendance workflow tests cover initial recording, unenrolled student denial, correction timestamps and teacher session ownership; student history and absence calculations are covered.
- [x] Notification tests cover configured deadline horizon and all four student event query paths; notification center tests cover current-user unread count and read/read-all scoping.

## Verification checkpoint (2026-12-07, resumed audit)
- [x] US05 student first-login route bypass closed in `studentGuard`; change-password route remains reachable while required and redirects to dashboard after the flag clears.
- [x] Angular production build passed after the guard change; login stylesheet remains 1.68 kB above its 8 kB component budget.
- [ ] New `student.guard.spec.ts` is bundled by Karma, but Chrome is unavailable; the assertions have not executed.
- [x] US06 lockout verification: full Maven suite passed 111 tests; includes a persisted rejected-login audit row, unknown/locked-account journal checks, threshold locking, and expired-lock authentication.
- [x] US03 logout verification: full Maven suite passed 111 tests; integration test confirms the authenticated session is invalidated and `/api/auth/me` returns 401 afterward.
- [-] US02 role isolation: DB-backed student login gets 403 on `/api/teacher/courses`; Angular role redirect assertion is added but awaits browser runner.
- [-] US04 token lifecycle and controller neutral response are covered by targeted tests (6 passed); actual SMTP delivery/reset remains an environment/integration check.
- [x] UI hook triage: removed the inset accent stripe from Filière cards and replaced it with a subtle tinted surface; duplicate side-tab findings are resolved by the same CSS change.
- [-] US10 teacher creation: added BCrypt-match persistence assertion and one-time-password UI state assertion; refreshed the create-account screen with responsive hierarchy, focus states, and branded feedback surfaces. Backend targeted tests (9) and Angular production build pass; browser test execution is still unavailable.
- [-] US11: audited current API/service and confirmation flow, added MariaDB soft-delete retention test, and restyled account-management layout for clearer hierarchy and narrow-screen use. Account row remains with login disabled and hidden from active lookups; linked history and authenticated browser checks remain pending.
- [-] US01: added HTTP/MySQL coverage proving a wrong password and unknown email return the same generic API detail; login typography now uses shared self-hosted Onest.
- [-] US02: expanded MariaDB-backed session isolation coverage to all role pairs; AuthenticationAttemptPersistenceTest passes 5/5. Added admin and teacher guard specs; Karma bundles them but cannot start Chrome in this environment. The server property configures 30m inactivity, but timeout expiry remains unverified.
- [-] US09 domain validation: added configurable institutional email domain (default `fst.utm.tn`) to `.env.example` and application configuration; student creation/account-update reject off-domain addresses. US09/US10 service tests pass (24 combined), and full backend suite now passes 111 tests.
- [-] US10 tests: service/controller 8 passed and MySQL persistence 1 passed. US11 service 13 passed and MariaDB persistence 1 passed. Angular production build passes; Karma generated the test bundle but Chrome launch failed because the configured binary is absent.

## User story review checkpoint (2026-12-07)
- [x] Reconciled the supplied inventory: 37 V1 stories and 6 committed V2 stories; detailed matrices are maintained separately in `docs/USER_STORIES_V1.md` and `docs/USER_STORIES_V2.md`.
- [x] Reviewed current audit evidence and worktree state. Existing implementation and verification notes are a baseline, not a fresh independent acceptance pass; preserve all pre-existing modifications.
- [ ] Execute the remaining criterion-level audit and update story statuses only after evidence is rechecked; prioritize unfinished V1 workflows and browser/integration checks, then confirm V2 acceptance clauses.

## US47-US48 focused audit (2026-12-07)
- [x] Inspected announcement CRUD, audience validation, student feed audience query, scheduler notification keys and related tests.
- [x] Focused Maven tests passed: `AdminAnnouncementControllerTest` and `StudentNotificationSchedulerTest` (2 tests, 0 failures/errors).
- [ ] US47 remains in progress: only the non-admin 403 path is asserted by its controller test; CRUD persistence, audience targeting and feed visibility lack database-backed acceptance evidence.
- [ ] US48 remains in progress: scheduler test checks SQL fragments and configured horizon only; actual recipient rows, duplicate suppression and event-to-recipient isolation lack database-backed evidence.
- [x] Unblocked backend compilation by correcting `JdbcTemplate.query` row-mapper overload selection in `AdminRequestDocumentService`; no US47/48 implementation defect was proven in this pass.

## US14 catalogue implementation (2026-12-07)
- [x] Added admin-only course catalog API operations to list, create, edit, and deactivate courses, with required active teacher validation and retained enrollment/history on deactivation.
- [x] Added catalog create/edit/deactivate controls to the existing administration academic screen and connected them to the typed Angular API service.
- [ ] Verify the new backend operations, UI interactions, empty-catalog behavior, and enrollment/history retention. Tests and builds are being left to the user on request.

## Full-story static review checkpoint (2026-12-07)
- [x] Reviewed the 37 V1 and 6 V2 story matrices against current route, controller, service, persistence, and UI references. No tests, builds, or application runtime checks were run in this checkpoint, per user instruction.
- [x] Corrected US56 student-profile lookup to use the current academic-class and program relationships, while retaining legacy profile fallback.
- [x] Updated V1/V2 matrices to distinguish code evidence from acceptance clauses that still require runtime or browser verification; no new story was marked fully verified.
- [ ] Remaining acceptance review: exercise authorization, persistence, notification recipients/deduplication, SMTP, session expiry, and 360px layouts when test/runtime verification is allowed.
- [x] Static acceptance review found and addressed stale announcement notification recipients on audience change/deletion; scheduler now limits deadline, course-announcement, and resource notifications to active student accounts.
- [ ] US47/US48 recipient targeting and cleanup still require runtime/database verification; no tests were run for these changes.

## Collective test run (2026-12-07)
- [x] Backend full Maven suite passed against local MariaDB: 135 tests, 0 failures, 0 errors, 0 skipped; Flyway validated all 13 migrations.
- [x] Angular production build passed with the current implementation. Existing login stylesheet budget warning: 9.68 kB against 8 kB.
- [ ] Angular unit assertions did not execute: Karma test bundle compiled, Chrome binary is absent, and Edge headless exited because its GPU process was unusable in this environment.
- [ ] No story statuses were upgraded based on build output alone; authenticated browser acceptance and 360px checks remain pending.

## UI/UX refinement checkpoint (2026-12-07)
- [x] Applied the verified Pro Max higher-education direction to role navigation: neutral app shells, consistent Onest/blue tokens, focus states, 44px controls, and compact mobile navigation for student and teacher spaces.
- [x] Added a dedicated administration shell with role-specific navigation, responsive secondary links, page context, and server logout feedback; preserved existing admin route URLs.
- [x] Reworked the administration announcement workflow with a structured composer, audience context, publication count, loading/empty/error states, and clear edit/delete actions.
- [x] Removed duplicate administration branding/logout from the dashboard interior after adding the shared shell.
- [x] Angular production build passed. No tests were run; visual browser acceptance across all role features remains manual.
- [x] Aligned the student workspace toolbar and typography with the same blue/neutral design tokens used by the role shells.

## Admin overview loading fix (2026-12-07)
- [x] Removed the duplicate `canActivate` session lookup on the admin parent; its `canActivateChild` guard still protects every admin screen.
- [x] Made the overview dashboard resolve its role from the child or parent route and default safely to ADMIN, avoiding a constructor exception if route data is inherited differently.
- [x] Angular production build passes; no tests were run. Confirm the authenticated admin overview in the browser.
- [x] Follow-up from admin overview spinner report: cache the user returned by the admin guard and reuse it in the overview instead of issuing a second `/api/auth/me` request; clear the cache after confirmed logout. Production build passes; browser confirmation remains pending.

## Notification recipient scope update (2026-12-07)
- [x] Scoped class and department announcement notices to students matching the selected audience and the active teachers of courses assigned to those classes; course announcements also reach the course teacher.
- [x] Last-minute session notices remain class-filtered for students and now also reach only the active teacher assigned to that session/course; duplicate reference keys are preserved.
- [x] Forced backend clean compile passed with tests skipped. No tests were run as requested.

## Password recovery repair (2026-12-07)
- [x] Added local-profile fallback: when SMTP credentials are absent, a known-account reset link is written to backend logs; configured SMTP continues to send email. The public response remains neutral, and delivery failures consume the token and are logged.
- [x] Reset requests now use the same 10–72 character, uppercase/lowercase/digit policy as account password changes. Successful recovery clears the temporary-password gate and login lock state.
- [x] Updated recovery screens and validation feedback in French; a completed token cannot be submitted twice from the page.
- [x] Angular production build passed and backend main sources are compiled; no tests were run. SMTP delivery and full authenticated recovery still need manual verification.

## Student dashboard and module UX refinement (2026-12-07)
- [x] Reorganized the student dashboard into a welcome area, next deadline, course/task/notification indicators, upcoming work, and recent updates, with loading, empty, retry, and accessible announcement states.
- [x] Refined student assignments, grades, teacher contacts, and profile screens with clearer hierarchy, responsive layouts, status labels, validation feedback, and explicit loading/error/empty/success states.
- [x] Added a shared student feature baseline for Onest typography, keyboard focus visibility, mobile sizing, and 44px controls; fixed Angular template escaping in the teachers empty state.
- [x] Angular production build passed; no tests were run per instruction. Browser review and manual interaction verification remain for the user.
