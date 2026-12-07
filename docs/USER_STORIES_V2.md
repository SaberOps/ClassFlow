# ClassFlow Version 2 Engaged User Story Audit

**Scope:** the six V2 stories supplied in the current audit request. Detailed evidence remains separate from the V1 matrix.

**Status key:** `PARTIAL` means implementation exists but at least one acceptance clause still needs evidence; `MISSING` means no implementation found; `COMPLETE` requires every clause to pass relevant tests or documented manual verification.

| ID | User story | Current status | Implementation evidence | Remaining verification |
|---|---|---|---|---|
| US31 | Student marks course tasks complete | PARTIAL | `StudentCourseTaskController/Service`, per-student completion entity/repository, checkbox in course detail. Targeted service tests pass for check, uncheck, and enrollment isolation. | Verify browser persistence/reload. |
| US38 | Absence totals and rate by course | PARTIAL | `StudentAttendanceService` computes present/absent/late totals and presence percentage; attendance page shows per-course rate and counts. Tests pass for the 60% calculation on 6 present, 2 absent and 2 late, plus the no-record case. | Verify own-data authorization in a logged-in session. |
| US45 | Day, week, month timetable views | PARTIAL | Day/week/month controls exist in admin, student and teacher timetable features; current date is highlighted and day/month selections navigate to the appropriate date. | Verify all views and navigation at desktop, tablet and 360px in a logged-in browser. |
| US59 | Student activity feed | PARTIAL | Student feed API/UI aggregates announcements, upcoming enrolled timetable sessions, and assignment deadlines with destination links. Timetable sessions are used for the unspecified “réunions” source. | Verify audience filtering, ordering, link targets, and layout with realistic data. |
| US44 | One-off session change/cancellation with notifications | PARTIAL | Admin update/cancel changes one timetable session, increments its change version, and targets prior/current teacher and enrolled class students with idempotent per-version notifications. Unit tests cover admin schedule validation and teacher fallback on cancellation. | Verify notification rows/recipients against real data and confirm regular timetable entries remain unchanged. |
| US24 | Private student-teacher course chat | PARTIAL | Student and teacher messaging surfaces and course-scoped backend messaging endpoints exist; schema stores messages and read timestamps. | Verify one-to-one course membership authorization, history, unread signaling, and persistence in an integrated session. |

## Verification checkpoint (2026-12-07)

- The full backend suite most recently passed 135 tests (0 failures/errors/skips) with local XAMPP MariaDB; Flyway validated V13. This includes US31 task-completion and US38 absence-calculation service tests.
- Angular production build passed; the login stylesheet exceeds its 8 kB budget by 1.68 kB. Karma compiled the current test bundle but could not launch Chrome, so no frontend test cases ran.
- No V2 story is marked complete yet. Feature presence is not acceptance verification.
- US31 check/uncheck, due-date display and enrollment isolation are present and covered by backend tests; persistence across an actual browser reload remains to verify.
- Responsive verification at 360px remains outstanding for US45 and US59; the local browser runner cannot launch Chrome.

## Static review checkpoint (2026-12-07)

- All six stories have corresponding backend and frontend implementation paths in the current source tree.
- Static review does not establish browser persistence, recipient correctness, or responsive usability; those acceptance clauses remain open.
- No tests, builds, or application runtime checks were run for this checkpoint, per the user's instruction.
