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
- [-] US01 Login: real institutional credentials, generic failures, password hashing; validate authentication behavior.
- [ ] US02 Roles/sessions: role workspaces, frontend route denial, backend 403, inactivity expiry.
- [ ] US03 Logout: invalidate server session; protected API denied after logout.
- [ ] US04 Password reset: unique hashed single-use expiring token; neutral unknown-email response; expiry/reuse checks.
- [ ] US05 Temporary password: required change server-side; visible and enforced strength rules; bypass checks.
- [ ] US06 Login lockout: configurable threshold/duration, event logging, server enforcement.
- [x] US09 Add student: generate and hash a secure one-time password, enforce first-login change, and reveal it only in the protected creation/reset response; admin screens display it. Backend suite (93 tests), focused Angular test, and production build passed; live manual E2E remains pending.
- [ ] US10 Add teacher: required identity/subject assignments, unique email, temporary credential, access.
- [ ] US11 Account lifecycle: edit/disable/delete confirmation; disabled login rejection; preserve history and referential integrity.
- [x] US12 Programs/classes/student assignment: class creation requires an initial student; admins can select a target class and confirm transfers. Backend validation prevents empty source classes; targeted academic tests pass and the 360px transfer flow was browser-checked with stubbed APIs. Live MySQL E2E remains pending.
- [x] US13 Assign teachers to classes: added independent teacher/class assignment management, authenticated teacher class-list API, and teacher workspace page; service tests pass. Live MySQL persistence check remains pending.
- [x] US14 Course catalog/enrollment: admin catalog CRUD/archiving, individual enrollment, teacher assignment, existing class enrollment, empty courses, and duplicate prevention implemented; targeted backend tests and Angular checks passed.
- [ ] US20 Course content publish: text/files/links, format/size constraints, immediate enrolled-student visibility and access control.
- [ ] US19 View content: enrolled-only, ordered publication, backend authorization.
- [ ] US18 My courses: own enrollments, course and teacher accuracy.
- [ ] US22 Download course documents: enrolled-only file access and filename behavior.
- [ ] US21 Edit/delete content: course teacher ownership, confirmation, modification timestamp.
- [ ] US26 Assignments: create/edit with title/instructions/attachment/required deadline and persistence.
- [ ] US27 Student assignments: relevant work only, deadline/status, deadline order.
- [x] US28 Submissions: require a student-owned stored upload, trust the stored filename, enforce the existing type/size limit and reject late submissions/replacements (chosen late policy). Targeted service tests pass; live persistence remains pending.
- [ ] US29 Teacher grading: submissions and missing work, grade/comment scale, ownership, persistence.
- [ ] US30 Grade privacy: own grades/comments organized by subject, student isolation.
- [ ] US35 Attendance: session roster, status and timestamp persistence.
- [ ] US36 Attendance correction: ownership and modification timestamp.
- [ ] US37 Student attendance: own history, subject/date/status grouping and isolation.
- [ ] US41 Timetable admin CRUD: required fields, conflict checks (teacher/room/class), publication/persistence.
- [ ] US42 Student timetable: weekly class schedule, course/room/teacher.
- [ ] US43 Teacher timetable: all assigned sessions/classes and authorization.
- [ ] US47 Announcements: admin CRUD, target audience (all/program/class), date and recipient visibility.
- [ ] US48 Notifications generation: relevant assignment deadlines/announcements/new or changed content, deduplication and configurable horizon.
- [ ] US49 Notification center: per-user unread count, read/read-all, date order.
- [x] US52 Admin request documents: added admin-only CRUD/replacement API and UI over shared file storage; ownership and validation checks have focused tests. Live persistence and student visibility remain pending.
- [ ] US53 Student request documents: descriptions and authorized downloads.
- [ ] US56 Own profile: role-relevant identity, class/program/subjects, own-data access.
- [x] US57 Profile edits: validate student phone and photo URL; support owned JPG/PNG uploads and secure inline preview while keeping identity fields immutable. Targeted backend validation tests pass and the 360px phone edit flow was browser-checked.
- [ ] US58 Teacher contacts: only teachers associated through student's courses, name/email/subjects.
- [-] US61 Responsive 360px+: verified affected admin document/academic, teacher classes, student profile, and submission flows at 360px with no horizontal overflow; remaining V1 screens/tablet verification is pending.

## Cross-cutting verification
- [-] Review authentication, role access, ownership, student data privacy, validation, safe errors, file access and database constraints for the six requested stories; broader V1 review remains pending.
- [x] Add/fix backend unit and integration tests for audited workflows; the focused requested-workflow suite passes (37 tests).
- [-] Add/fix frontend tests for routes, forms, error states and workflows; new service tests were added and test bundles compile, but Chrome is unavailable so Karma cases did not run.
- [-] Confirm schema compatibility; no migration was needed because the required tables already exist, but live migration/data validation is blocked by unavailable MySQL.
- [-] Run backend tests/build, frontend tests/build/lint/type checks where configured; focused backend and Angular production build pass, full DB-backed suite and Karma execution are environment-blocked.
- [-] Verify core integration workflows and 360px responsive behavior where environment supports it; browser checks used mocked API responses, not live persistence.
- [-] Reassess the six requested V1 stories and update their evidence in `docs/USER_STORIES_V1.md` and this file; the remaining stories still need review.
- [ ] Confirm V2 stories were not implemented except unavoidable shared preparation; summarize remaining issues and verified completion rate.

## Current verification checkpoint (2026-11-29)
- [x] Fixed the student-account creation HTTP 500 root cause: MariaDB rejected Hibernate-generated `FOR UPDATE OF` SQL. Locking repository queries now use explicit `FOR UPDATE`; the database-backed class-lock test and academic service/controller tests pass (21 total). Restart the already-running backend and verify the form manually before considering the live issue closed.
- [x] US14 implementation (2026-12-02): admins can manage the catalog, assign teachers, enroll individual students idempotently, and use the existing class-based enrollment flow. Targeted backend tests passed (17 tests); Angular production build and focused service tests passed (2 tests). Live database/manual end-to-end verification remains outstanding.
- [x] Angular production build: passed; Angular reports component-style budget warnings (no build errors).
- [ ] Angular unit tests: Karma bundling succeeded, but Chrome is absent at the configured path. An Edge headless fallback was also attempted; Edge failed to start under the runner because its GPU process exited in this environment. No frontend test cases were verified.
- [x] Backend tests: the checked-in wrapper failed before Maven startup (`icm` / `NullArray`), so the cached Maven distribution was run directly. With XAMPP MySQL available, all 74 tests passed (0 failures, 0 errors, 0 skipped).
- [x] US47 authorization gap: added class-level `@PreAuthorize("hasRole('ADMIN')")` to the admin announcement controller and a MockMvc check; targeted test passed (1 test, 0 failures/errors).
- [x] Local backend startup check: added the missing Actuator starter for the already-configured health endpoint, permitted the status-only health route, and made the local SMTP health check opt-in. With XAMPP MySQL running, Flyway validated/applied through V11; `/actuator/health` returned 200/UP, `/api/auth/csrf` returned 200, and unauthenticated `/api/auth/me` remained 401.
- [x] Re-run backend persistence/context tests with MySQL available; all passed. Frontend tests remain blocked because Chrome is absent and the Edge headless fallback cannot start in this environment.
- [-] Source-level V1 review (2026-12-02): documented confirmed gaps/partial stories in `docs/USER_STORIES_V1.md` (US12–13, US28, US52, US57, US61); US09 credential flow and US14 implementation have targeted verification, while live database/manual end-to-end verification remains outstanding. Graphify CLI was unavailable in this session.
- [ ] Audit all 37 stories end-to-end; current story statuses remain pending and none is considered complete solely from source presence or the passing frontend build.

## Additional requested scope (outside the 37-story V1 matrix)
- [x] Improving the admin interface across the dashboard, course catalog, academic directory, users, announcements, and timetable: added shared responsive navigation, translated/polished screen content, and searchable course/class directories. Angular production build passed; all six admin routes were smoke-tested and checked at 360px with no horizontal page overflow.
- [x] Hiding the course-creation and individual-enrollment forms until their respective catalog buttons are pressed; verified both toggles in the browser, including collapsed initial state and independent open/close behavior. Angular production build passed.
- [x] Hiding class-course assignment, new program, announcement drafting, and timetable session forms behind their own buttons; verified collapsed/open/close states and contextual session creation in the browser, with no horizontal overflow at 360px. Angular production build passed.
- [-] US45 day/week/month timetable views: integrated into student, teacher, and admin frontends; month data loads through the existing weekly APIs; today is highlighted. Angular production build passes. Manual browser review remains pending.
- [-] US44 one-off timetable changes and cancellations: admin updates affect a single session row; delete now marks that occurrence cancelled; immediate notifications target enrolled students in the affected class and the assigned teacher. `AdminTimetableServiceTest` passed (7 tests); the full backend suite had 2 database connection errors (`BackendSpringbootApplicationTests`, `AdminTeacherPersistenceTest`) because MySQL was unavailable. Database-backed notification verification remains pending.

## Requested stories verification checkpoint (2026-12-04)
- [x] Added US52 admin request-document CRUD/replacement, US13 standalone teacher/class assignments and teacher visibility, US12 transfer confirmation UI, US28 owned-file submission validation, and US57 profile phone/photo validation with photo uploads.
- [x] Targeted backend suite: 37 tests passed (0 failures/errors).
- [x] Angular production build passed; Angular reported component-style budget warnings.
- [x] Integrated-browser checks at 360px measured 345px document width on the inspected pages (admin request documents, admin academic assignments/transfers, teacher classes, student profile, and student submission). Transfer confirmation payload, profile phone validation/save, and mocked upload/submit flow were exercised.
- [-] Full backend suite: 105 tests ran, 0 assertion failures, 3 context errors because MySQL was unreachable (`Connection refused`); database-backed persistence/context verification remains outstanding.
- [-] Angular Karma specs compiled but could not execute because Chrome is absent at the configured path.
- [ ] Re-run live database and browser end-to-end workflows when MySQL and a supported Karma browser are available; continue the remaining US61 tablet/all-screen audit.
- [ ] Graphify could not be queried or updated because the CLI is unavailable in this environment.
