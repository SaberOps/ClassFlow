# ClassFlow Version 1 User Story Audit

**Requirements source:** V1 user stories and acceptance criteria supplied in the audit task. The checkout is ClassFlow, despite the task's VECTRA label. V2 stories are out of scope.

**Status key:** `PARTIAL` = code exists but criteria are not fully verified; `MISSING` = no implementation found; `BROKEN` = behavior fails; `INSECURE` = access/security criterion fails; `COMPLETE` = every criterion verified. Until the audit and tests are complete, no story is considered complete.

## Story matrix

| ID | User story | Initial status | Final status | Implementation references | Verification / remaining issues |
|---|---|---|---|---|---|
| US01 | Login with institutional email and password | PARTIAL (audit pending) | Pending | `backend-springboot/.../user/auth`, `frontend-angular/.../auth` | Verify database authentication, generic failure, password hashing, role workspace. |
| US02 | Role-specific sessions and workspaces | PARTIAL (audit pending) | Pending | backend config/security; Angular routes/guards | Verify role isolation, API 403, session inactivity expiry. |
| US03 | Logout | PARTIAL (audit pending) | Pending | auth controller/service; Angular auth service | Verify server session invalidation and protected API denial. |
| US04 | Password reset | PARTIAL (README describes US05 reset flow) | Pending | `backend-springboot/.../auth/passwordreset`; Angular auth | Verify unique single-use expiry, neutral unknown email, token reuse. |
| US05 | Change temporary password | PARTIAL (audit pending) | Pending | backend auth/filter/admin user; frontend auth | Verify mandatory server enforcement and visible strength rules/bypass denial. |
| US06 | Lock account after repeated login failures | PARTIAL (README describes five failures/15 min) | Pending | auth/security and `V9__complete_story_workflows.sql` | Verify configurability, logging, and server-side lock/unlock. |
| US09 | Add student | IMPLEMENTED (tests pass; manual E2E pending) | Full backend suite passes (93 tests); focused Angular test and production build pass. Creation returns a generated temporary password and requires changing it at first login. | `backend-springboot/.../academic`; Angular admin academic and user creation | Verify account creation and first-login password change against a live database. |
| US10 | Add teacher | PARTIAL (audit pending) | Pending | `backend-springboot/.../user/admin`; Angular admin | Verify subject/class assignment, uniqueness, temporary password, persistence/access. |
| US11 | Edit, disable, and delete accounts | PARTIAL (audit pending) | Pending | `backend-springboot/.../user/admin`; Angular admin | Verify confirmation, disabled login, retained history and referential behavior. |
| US12 | Manage programs, classes, and student assignments | PARTIAL (backend implemented; transfer UI pending) | Full backend suite passes (92 tests); Angular build and 360px class-form check pass. Class creation requires an initial student and transfer API requires confirmation. Manual database workflow and transfer UI remain pending. | `backend-springboot/.../academic`; Angular admin academic | Verify relationships, existing-data behavior, and confirmed transfer workflow. |
| US13 | Assign teachers to classes | PARTIAL (audit pending) | Pending | academic/admin modules; teacher workspace | Verify persistence, multi-class assignments, visibility and authorization. |
| US14 | Course catalog and enrollment | PARTIAL (audit pending) | PARTIAL | `admin/course`, `student/course`, academic enrollment; Angular `features/admin/courses` | Admin CRUD/archiving, individual enrollment and existing class enrollment are implemented. Targeted backend/frontend checks pass; live persistence and manual end-to-end workflow remain unverified. |
| US20 | Create and publish course content | PARTIAL (audit pending) | Pending | `teacher/course`, `student/resource`, `common/FileStorageService` | Verify text/file/link, file limits/types, immediate visibility and permissions. |
| US19 | View course content | PARTIAL (audit pending) | Pending | student course/resource APIs and UI | Verify enrolled-only access and publication ordering. |
| US18 | My courses | PARTIAL (audit pending) | Pending | `student/course`; Angular student courses | Verify only own enrollments and accurate teacher/course details. |
| US22 | Download course documents | PARTIAL (audit pending) | Pending | `/api/files`, resource APIs and Angular course UI | Verify enrollment-gated file retrieval and filename preservation. |
| US21 | Edit or delete course content | PARTIAL (audit pending) | Pending | teacher course APIs/UI | Verify course teacher ownership, confirmation and modification timestamp. |
| US26 | Create assignments | PARTIAL (audit pending) | Pending | teacher/student assignment modules | Verify required deadline, attachments, create/edit, persistence and student visibility. |
| US27 | View assignments and deadlines | PARTIAL (audit pending) | Pending | student assignment APIs/UI | Verify own relevant assignments, deadline/status, order. |
| US28 | Submit assignments | PARTIAL (audit pending) | Pending | submission/file services and student assignment UI | Verify deadline policy, validation, storage, replacement and confirmation. |
| US29 | View submissions and grade | PARTIAL (audit pending) | Pending | teacher assignment and submission services/UI | Verify submitted/missing roster, grade scale/comments, ownership and persistence. |
| US30 | View grades | PARTIAL (audit pending) | Pending | student assignment/grade APIs/UI | Verify own-only privacy and subject organization. |
| US35 | Record attendance by session | PARTIAL (audit pending) | Pending | teacher attendance services/API/UI | Verify enrolled roster, statuses, session/student/date association, timestamp persistence. |
| US36 | Correct attendance | PARTIAL (audit pending) | Pending | teacher attendance services/API/UI | Verify modification date and teacher/session authorization. |
| US37 | View student attendance | PARTIAL (audit pending) | Pending | student attendance services/API/UI | Verify own-only subject/date/status history. |
| US41 | Manage timetable | PARTIAL (audit pending) | Pending | admin timetable services/API/UI | Verify required fields, CRUD, teacher/room/class conflict checks and publication. |
| US42 | Student timetable | PARTIAL (audit pending) | Pending | student timetable service/API/UI | Verify weekly class schedule with course/room/teacher. |
| US43 | Teacher timetable | PARTIAL (audit pending) | Pending | teacher timetable service/API/UI | Verify all assigned sessions/classes and access control. |
| US47 | Publish announcements | BROKEN at baseline | Pending | `backend-springboot/.../admin/announcement`; `frontend-angular/.../admin/announcements`; route `admin/announcements` | Repaired controller-service split and admin CRUD UI. Added class-level admin method authorization and verified a non-admin receives 403 without service/repository access (targeted MockMvc test passed). Still verify full CRUD persistence, audience recipient filtering, and client behavior. |
| US48 | In-app notifications | PARTIAL (README explicitly notes teacher event generation incomplete) | Pending | student notification scheduler/services; content/assignment/announcement events | Verify recipient relevance, all required event generation, deduplication, configurable deadline horizon. |
| US49 | Notification center | PARTIAL (audit pending) | Pending | student notification API/UI | Verify unread count, read/read-all, ordering and per-user isolation. |
| US52 | Manage request documents | PARTIAL (audit pending) | Pending | request-document admin/service/file storage | Verify CRUD, replacement, persistence and immediate visibility. |
| US53 | View and download request documents | PARTIAL (audit pending) | Pending | student request-document APIs/UI | Verify descriptions, downloads and authorization. |
| US56 | View profile | PARTIAL (audit pending) | Pending | profile services/API and role UI | Verify own profile and role-relevant identity/class/program/subjects. |
| US57 | Edit profile | PARTIAL (audit pending) | Pending | profile services/API/UI | Verify allowed fields, immutable identity, validation, upload/storage and persistence. |
| US58 | Teacher contacts | PARTIAL (audit pending) | Pending | student extended/portal services/UI | Verify teachers derived only from student's courses and accurate subject/email. |
| US61 | Responsive mobile interface | PARTIAL (audit pending) | Pending | Angular styles and responsive layout | Verify core flows at 360px and tablet; fix overflow and unusable controls. |

## Acceptance criteria supplied for V1

The following criteria are the authoritative detailed checklist. Each clause must be individually verified before a story is marked complete.

### Authentication and accounts
- **US01:** institutional email/password authentication; valid credentials open the correct role workspace; invalid credentials produce a generic error; passwords are securely hashed; authentication is real and server-side.
- **US02:** separate student/teacher/administration workspaces; only authorized role features; direct unauthorized routes denied; backend rejects bypass attempts with appropriate 403; inactivity expiry follows configuration.
- **US03:** logout invalidates the server session, navigates to login, and denies protected resources after logout.
- **US04:** reset link sent to institutional email; unique, securely generated, single-use, time-limited; unknown addresses get neutral response; verify expiry, invalidity, reuse.
- **US05:** temporary-password users must change it on first login; strength requirements are visible and validated; direct API/route bypass denied.
- **US06:** configurable repeated-failure threshold; configurable automatic unlock or admin unlock; relevant attempts logged; enforcement server-side.
- **US09:** admin creates students; required name/email/class; institutional email unique; exactly one class; secure temporary password; persisted account.
- **US10:** admin creates teachers; name/email/subject assignments; unique email; secure temporary password; persisted and correct access.
- **US11:** admin modifies/disables/deletes accounts; disabled users cannot authenticate; disable preserves historical data; deletion confirmation; appropriate referential integrity/deletion behavior.

### Academic structure
- **US12:** admin manages programs/classes; classes have at least one student per acceptance/system constraints; student belongs to one class; class changes require confirmation; database/backend enforce relationships.
- **US13:** admin assigns teachers to one or multiple classes; persisted assignments appear in teacher workspace and are authorized.
- **US14:** admin manages course catalog; students enrolled individually/by class; students have multiple courses; courses may be empty; teachers assigned; relationships valid and duplicate enrollment prevented.

### Course content
- **US20:** authorized teachers create text/files/links; supported formats and maximum size defined/enforced; enrolled students see published content immediately; access permissions verified.
- **US19:** students access only enrolled course content; order by publication date; authorization server-side.
- **US18:** students see only own enrolled courses, course name and teacher, accurate and authorized.
- **US22:** enrolled students download course files only; preserve original filenames where appropriate; test actual permission and download.
- **US21:** only course teacher edits/deletes content; deletion confirmation; last modification date displayed; server authorization.

### Assignments and grades
- **US26:** teachers create/edit assignments for own courses; title, instructions, optional attachment, mandatory deadline; visible to enrolled students; persisted.
- **US27:** students see relevant assignments, deadline and pending/submitted/graded status; sorted by deadline.
- **US28:** students submit before deadline; validate file format/size; confirmation; replace before deadline; document and enforce late policy (choose configurable policy if spec undecided); verify storage/persistence/authorization.
- **US29:** teachers see submissions and non-submissions; assign scale-valid grades and optional comments; authorization and persistence.
- **US30:** students see own grades/comments organized by subject; never access another student's grades; backend restrictions.

### Attendance and timetable
- **US35:** teacher records attendance by session; enrolled list prepopulated; each status associated with student/course-session/date; timestamped and persisted.
- **US36:** teacher modifies existing attendance; last-modified date preserved; only authorized records editable.
- **US37:** student views own attendance/absences by subject, date, status; no access to another student.
- **US41:** admin timetable create/edit/delete; required class/course/teacher/room/day/time; detect teacher/room/class conflicts and prevent conflicts as appropriate; publish and persist changes.
- **US42:** student weekly class timetable with course, room, teacher, schedule.
- **US43:** teacher sees every scheduled session including assigned classes; correct data and authorization.

### Announcements and notifications
- **US47:** admin publishes/edits/deletes announcements with title/content/audience/publication date; target all, program, or class; only intended recipients see them.
- **US48:** students notified of upcoming assignment deadlines, admin announcements, new content and content changes; relevant recipients only; no duplicates; configurable upcoming-deadline definition; verify generation/persistence.
- **US49:** unread count; individual/read-all actions; ordered by date; user-specific authorization.

### Documents, profile and contacts
- **US52:** admin request-document create/edit/delete, title/description/file; immediate visibility; replace existing file; actual storage/persistence.
- **US53:** students view clear request-document descriptions and one-click download; verify permissions.
- **US56:** users view own profile; student identity/email/class/program and teacher identity/email/subjects; own profile only.
- **US57:** users edit allowed phone/photo/password as applicable; immutable identity enforced server-side; validate fields/uploads; persist.
- **US58:** students see names/emails/subjects only for teachers associated with their courses; authorize and verify data.

### Responsive interface
- **US61:** usable smartphone/tablet layout at 360px; verify navigation, forms, tables, timetable, notifications, content, submissions, profile; correct horizontal overflow, inaccessible actions, layout failures and broken interactions.

## Audit notes

- Source-level review checkpoint (2026-12-02): the code paths below were inspected, but this is not end-to-end acceptance verification. No story is marked COMPLETE from source presence alone.
- **US52 — MISSING (admin management):** students can list/download request documents, but no admin CRUD controller or admin UI was found. The student read path is in `StudentPortalController` / `StudentPortalService`; the Angular route is student-only.
- **US14 — IMPLEMENTED, TARGETED TESTS PASS:** admins now have a course catalog to create, edit, list, and archive/reactivate teacher-assigned courses; enroll an individual student; and inspect enrolled students. The existing class assignment workflow enrolls current and future class members. Empty courses are allowed; duplicate individual enrollment is idempotent and backed by the existing unique `(course_id, student_id)` constraint. Live database persistence and a manual end-to-end browser workflow remain unverified. See [AdminCourseController](../backend-springboot/src/main/java/com/classflow/backendspringboot/admin/course/AdminCourseController.java), [AdminCourseService](../backend-springboot/src/main/java/com/classflow/backendspringboot/admin/course/AdminCourseService.java), and [CourseCatalogComponent](../frontend-angular/src/app/features/admin/courses/course-catalog.component.ts).
- **US12 — BACKEND IMPLEMENTED; STORY PARTIAL:** class creation now requires `initialStudent` and persists the class and first student transactionally; the admin class form collects those details. `PUT /api/admin/filieres/students/{id}/class` requires `confirmed: true`, locks the source and target classes, prevents moving the last student, and enrolls the student in destination-class courses. Deleting a class's last student is also rejected. Existing empty classes are not migrated; the transfer-confirmation UI and manual database end-to-end verification remain pending.
- **US09 — IMPLEMENTED; MANUAL E2E PENDING:** student creation and credential repair now generate a cryptographically random temporary password, store only its hash, set `mustChangePassword`, and return the plaintext only in the protected one-time admin response. Both admin student-creation screens display the credential; the existing student auth filter and password-change flow enforce first-login replacement. Backend tests verify generation, hashing, disclosure response, and forced change; Angular build and focused UI test pass.
- **US13 — PARTIAL:** teacher/class association is only available indirectly by assigning a teacher-owned course to a class; no separate teacher-to-class assignment workflow was found.
- **US28 — PARTIAL:** late submission and replacement deadlines are enforced, but the submission service stores the supplied filename and URL without validating an uploaded file's type, size, or ownership.
- **US57 — PARTIAL:** student and teacher profile editing exists for phone/photo URL; the student update path does not validate these fields, and photo upload is not implemented (photo is a URL).
- **US61 — NOT VERIFIED:** the required 360px interaction/layout check has not been performed. Existing responsive styles or a production build do not verify this acceptance criterion.
- Relevant implementation references: [AdminAcademicController](../backend-springboot/src/main/java/com/classflow/backendspringboot/academic/AdminAcademicController.java), [AdminAcademicService](../backend-springboot/src/main/java/com/classflow/backendspringboot/academic/AdminAcademicService.java), [TeacherCourseController](../backend-springboot/src/main/java/com/classflow/backendspringboot/teacher/course/TeacherCourseController.java), [StudentSubmissionService](../backend-springboot/src/main/java/com/classflow/backendspringboot/student/submission/StudentSubmissionService.java), [StudentPortalService](../backend-springboot/src/main/java/com/classflow/backendspringboot/student/portal/StudentPortalService.java), and [TeacherPortalService](../backend-springboot/src/main/java/com/classflow/backendspringboot/teacher/portal/TeacherPortalService.java).
- The other story paths were found in source and/or tests during the inventory, but their complete acceptance criteria still need targeted verification; they are not being declared COMPLETE here.
- Graphify's graph file exists, but its CLI was not available in this session, so no Graphify query was run. The review used repository search and direct source inspection instead.
- Verification checkpoint (2026-11-29): Angular production build passed with component-style budget warnings. Angular test bundles compiled, but Karma could not start Chrome because the configured Chrome binary is absent. An Edge headless fallback also failed because Edge's GPU process exited in this environment. The checked-in backend wrapper failed before Maven startup in its embedded PowerShell invocation (`icm` / `NullArray`); Java 25 is available and system Maven is not on PATH. These results do not verify individual acceptance criteria; story final statuses remain pending.
- Backend verification update: running the cached Maven distribution directly compiled 127 production and 22 test source files. The full run reported 73 tests, 71 passed, 0 assertion failures, 2 errors and 0 skipped; both errors were context/persistence tests blocked by MySQL `Connection refused`. The targeted `AdminAnnouncementControllerTest` passed (1 test, 0 failures/errors), confirming non-admin denial for US47's admin API. Story remains partial until all acceptance criteria are checked.
- Local startup repair (2026-11-29): the POM lacked the Actuator starter despite health endpoint configuration; added it and made only `/actuator/health` public. Health reported DOWN because the local SMTP credentials were not valid; local mail health checking is now opt-in via `SMTP_HEALTH_ENABLED=true`. With local XAMPP MySQL running, Flyway reached V11, health returned 200/UP, CSRF returned 200, and unauthenticated `/api/auth/me` returned 401. This is a local runtime check, not verification of email delivery or all V1 stories.
- Latest backend suite re-run with XAMPP MySQL available: 74 tests passed, 0 failures, 0 errors, 0 skipped. The earlier 2 database-dependent test errors are resolved in this local run.
- Frontend build initially failed because tracked `app.routes.ts` contained announcement component code and `student/feed/feed.component.ts` contained Java code. Both are restored from the last valid tree state. The Angular production build subsequently passed.
- Backend compilation initially failed because `StudentPortalController.java` contained Angular routes, `StudentPortalService.java` contained a duplicate controller, and `AdminAnnouncementService.java` duplicated its controller. The portal files were restored and the announcement service was implemented. Backend main compilation passed; test execution then reached a context-load error because local MySQL was unavailable. A stale auth test constructor was updated after the test compiler caught it.
- Graphify CLI was installed and Codex project configuration was added. Code-only graph extraction produced 2,140 nodes and 6,275 edges. SQL extraction lacks the optional `tree_sitter_sql` dependency; community names fell back because no authenticated Claude CLI was available. No semantic extraction was performed.
- The repository README records incomplete automatic notification generation for teachers. User requirements here specifically list student notification events; implementation must be checked independently against those criteria.
- No V2 story is being implemented as part of this audit.
