# Graph Report - ClassFlow  (2026-11-29)

## Corpus Check
- 245 files · ~60,421 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 26 file(s) not represented in the graph (top: .css 8, .scss 6, (none) 5)

## Summary
- 2188 nodes · 6550 edges · 108 communities (54 shown, 54 thin omitted)
- Extraction: 84% EXTRACTED · 16% INFERRED · 0% AMBIGUOUS · INFERRED: 1016 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c2d2a461`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- @angular/core
- app.routes.ts
- AuthenticationConfig.java
- user-list.component.ts
- User.java
- @angular/router
- package.json
- AdminTeacherControllerTest.java
- options
- filiere-management.component.ts
- TeacherApiService
- list
- timetable.component.ts
- TimetableSession
- org.springframework.jdbc.core.JdbcTemplate
- org.junit.jupiter.api.Test
- TeacherAssignmentController
- .findByEmailIgnoreCaseAndDeletedAtIsNull
- AdminTimetableComponent
- User
- CourseRepository
- .detail
- Submission
- .require
- with
- FileStorageService
- Assignment
- AdminUserServiceTest
- AdminAcademicService
- .updateStudentAccount
- AdminAnnouncementController
- TeacherTimetableController
- ClassGroup
- CourseTask
- StudentExtendedService
- AdminUserServiceTest.java
- org.springframework.security.crypto.password.PasswordEncoder
- TimetableSessionRepository
- TeacherCoursesComponent
- TeacherCourseController
- CurrentStudent
- filiere-management.component.ts
- AssignmentStatus
- TeacherProfileComponent
- AdminTimetableServiceTest
- .detail
- admin-timetable.component.ts
- .list
- AssignmentAttachment
- org.springframework.transaction.annotation.Transactional
- app.config.ts
- AttendanceStatus
- Resource
- UserRepository
- AssignmentsComponent
- .create
- AdminAnnouncementsComponent
- Role
- DashboardComponent
- FeedComponent
- .week
- StudentLayoutComponent
- TeachersComponent
- AttendanceComponent
- AdminTimetableService
- AcademicClass
- TeacherAssignmentsComponent
- NotificationType
- org.springframework.security.core.Authentication
- session
- TeacherAttendanceComponent
- application.yml
- jpa
- TeacherDashboardComponent
- TeacherTimetableComponent
- TeacherChangePasswordComponent
- .submit
- spring
- smtp
- NotificationsComponent
- TimetableComponent
- TeacherNotificationsComponent
- BackendSpringbootApplication.java
- datasource
- web
- mail
- .correctionRetainsOriginalTimestampAndAddsModificationTimestamp
- MessagesComponent
- ProfileComponent
- StudentApiService
- StudentCourseTaskCompletion
- ForgotPasswordComponent
- ResetPasswordComponent
- AssignmentDetailComponent
- workspace.globals.yaml
- workspace
- rxjs
- org.junit.jupiter.api.Test
- com.classflow:backend-springboot
- ConflictException
- GradesComponent
- ApiExceptionHandler.java
- CurrentTeacher

## God Nodes (most connected - your core abstractions)
1. `User` - 239 edges
2. `Course` - 81 edges
3. `NotFoundException` - 73 edges
4. `@angular/core` - 63 edges
5. `TimetableSession` - 57 edges
6. `EnrollmentRepository` - 52 edges
7. `UserRepository` - 50 edges
8. `Role` - 49 edges
9. `StudentApiService` - 44 edges
10. `Assignment` - 40 edges

## Surprising Connections (you probably didn't know these)
- `DemoUser` --references--> `Role`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/config/LocalDemoUserInitializer.java → backend-springboot/src/main/java/com/classflow/backendspringboot/user/Role.java
- `AdminTimetableService` --references--> `AcademicClassRepository`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java → backend-springboot/src/main/java/com/classflow/backendspringboot/academic/AcademicClassRepository.java
- `AdminTimetableService` --references--> `FiliereRepository`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java → backend-springboot/src/main/java/com/classflow/backendspringboot/academic/FiliereRepository.java
- `AdminTimetableService` --references--> `CourseRepository`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java → backend-springboot/src/main/java/com/classflow/backendspringboot/student/course/CourseRepository.java
- `AdminTimetableService` --references--> `TimetableSessionRepository`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java → backend-springboot/src/main/java/com/classflow/backendspringboot/student/timetable/TimetableSessionRepository.java

## Import Cycles
- None detected.

## Communities (108 total, 54 thin omitted)

### Community 0 - "@angular/core"
Cohesion: 0.13
Nodes (19): TeacherAssignment, TeacherAssignmentDetail, TeacherCourse, TeacherCourseStudent, TeacherNotification, TeacherProfile, TeacherResource, TeacherResourceType (+11 more)

### Community 1 - "app.routes.ts"
Cohesion: 0.15
Nodes (18): CourseDetailComponent, AbsenceJustification, AssignmentDetail, AssignmentListItem, AssignmentStatus, AttendanceOverview, AttendanceStatus, CourseDetail (+10 more)

### Community 3 - "user-list.component.ts"
Cohesion: 0.07
Nodes (15): AdminUserService, apiErrorMessage(), UserEditDialogComponent, PendingAction, StatusFilter, UserListComponent, AdminUser, AdminUserProfile (+7 more)

### Community 4 - "User.java"
Cohesion: 0.08
Nodes (7): PasswordResetToken, PasswordResetTokenRepository, PasswordResetUserRepository, EmailService, PasswordResetService, TemporaryPasswordGenerator, PasswordResetServiceTest

### Community 5 - "@angular/router"
Cohesion: 0.10
Nodes (11): AuthResponse, AuthService, homePathForRole(), UserRole, adminGuard(), teacherGuard(), Login, isUserRole() (+3 more)

### Community 6 - "package.json"
Cohesion: 0.05
Nodes (48): dependencies, @angular/common@^19.2.0, @angular/compiler@^19.2.0, @angular/core@^19.2.0, @angular/forms@^19.2.0, @angular/platform-browser@^19.2.0, @angular/platform-browser-dynamic@^19.2.0, @angular/router@^19.2.0 (+40 more)

### Community 7 - "AdminTeacherControllerTest.java"
Cohesion: 0.12
Nodes (5): CorsConfig, MethodSecurityConfig, AdminAcademicControllerTest, AdminAnnouncementControllerTest, AdminTeacherControllerTest

### Community 8 - "options"
Cohesion: 0.05
Nodes (46): build, extract-i18n, serve, test, builder, configurations, defaultConfiguration, options (+38 more)

### Community 9 - "filiere-management.component.ts"
Cohesion: 0.05
Nodes (13): AcademicAdminService, CourseAssignmentClass, CourseAssignmentCourse, CourseAssignmentTeacher, AcademicClass, AcademicStudent, Filiere, FiliereManagementComponent (+5 more)

### Community 14 - "timetable.component.ts"
Cohesion: 0.41
Nodes (8): calendarDates(), DatedTimetableSession, localDateKey(), shiftTimetableDate(), startOfTimetableWeek(), timetableDays(), TimetableView, weeksToLoad()

### Community 16 - "org.springframework.jdbc.core.JdbcTemplate"
Cohesion: 0.25
Nodes (4): TeacherMessageController, ReplyRequest, TeacherMessageService, MessageDto

### Community 21 - "User"
Cohesion: 0.07
Nodes (4): Enrollment, Course, CourseRequest, User

### Community 22 - "CourseRepository"
Cohesion: 0.17
Nodes (11): EnrollmentRepository, AssignmentAttachmentRepository, AssignmentRepository, StudentAssignmentController, StudentAssignmentService, StudentSubmissionService, SubmissionRepository, TeacherAssignmentService (+3 more)

### Community 25 - ".require"
Cohesion: 0.12
Nodes (9): TeacherPortalController, PasswordRequest, ProfileRequest, TeacherPortalService, NotificationDto, PasswordUpdate, ProfileDto, ProfileUpdate (+1 more)

### Community 26 - "with"
Cohesion: 0.08
Nodes (29): defaults, name, runs-on, steps, run, defaults, name, runs-on (+21 more)

### Community 27 - "FileStorageService"
Cohesion: 0.15
Nodes (4): FileController, FileStorageService, FileDownload, StoredFile

### Community 29 - "AdminUserServiceTest"
Cohesion: 0.21
Nodes (3): AdminUserService, UpdateUserRequest, AdminUserServiceTest

### Community 30 - "AdminAcademicService"
Cohesion: 0.06
Nodes (22): AdminAcademicController, CourseAssignmentRequest, AdminAcademicService, AcademicClassOption, AssignedClassOption, CourseAssignmentOptions, CourseAssignmentRequest, CourseAssignmentResponse (+14 more)

### Community 31 - ".updateStudentAccount"
Cohesion: 0.17
Nodes (4): StudentResponse, UpdateStudentLoginRequest, Student, StudentRepository

### Community 32 - "AdminAnnouncementController"
Cohesion: 0.17
Nodes (4): AdminAnnouncementController, AnnouncementRequest, AdminAnnouncementService, AnnouncementSummary

### Community 36 - "CourseTask"
Cohesion: 0.12
Nodes (5): CourseRepository, CourseTask, TaskRequest, TeacherCourseTaskService, TaskItem

### Community 37 - "StudentExtendedService"
Cohesion: 0.16
Nodes (9): StudentExtendedController, JustificationRequest, MessageRequest, StudentExtendedService, FeedItemDto, JustificationDto, JustificationRequest, MessageDto (+1 more)

### Community 38 - "AdminUserServiceTest.java"
Cohesion: 0.08
Nodes (5): AuthenticationConfigTest, StudentResourceServiceTest, StudentTimetableServiceTest, TeacherCourseServiceTest, ClassFlowUserDetailsServiceTest

### Community 40 - "TimetableSessionRepository"
Cohesion: 0.22
Nodes (4): AttendanceRecordRepository, TimetableSessionRepository, TeacherAttendanceService, TeacherAttendanceServiceTest

### Community 42 - "TeacherCourseController"
Cohesion: 0.17
Nodes (4): TeacherCourseController, ContentRequest, CreateCourseRequest, CourseItem

### Community 43 - "CurrentStudent"
Cohesion: 0.16
Nodes (5): CurrentStudent, StudentCourseController, StudentCourseTaskController, CompletionRequest, CompletionResponse

### Community 45 - "AssignmentStatus"
Cohesion: 0.13
Nodes (12): AssignmentStatus, GRADED, IN_REVIEW, LATE, SUBMITTED, TODO, AssignmentDtos, AssignmentDetail (+4 more)

### Community 48 - ".detail"
Cohesion: 0.20
Nodes (7): CourseDtos, AssignmentBrief, CourseDetail, CourseSummary, ResourceBrief, TaskBrief, TeacherInfo

### Community 49 - "admin-timetable.component.ts"
Cohesion: 0.12
Nodes (12): DayGroup, emptyDraft(), SessionDraft, AdminTimetableOptions, AdminTimetableService, AdminTimetableSession, TimetableClassOption, TimetableCourseOption (+4 more)

### Community 51 - "AssignmentAttachment"
Cohesion: 0.09
Nodes (6): AssignmentAttachment, AssignmentRequest, AttachmentRequest, AssignmentItem, AssignmentRequest, AttachmentItem

### Community 53 - "app.config.ts"
Cohesion: 0.14
Nodes (8): AppComponent, appConfig, routes, csrfInterceptor(), readCookie(), ADMIN_USERS_ROUTES, @angular/router, FeedComponent

### Community 54 - "AttendanceStatus"
Cohesion: 0.16
Nodes (9): AttendanceStatus, ABSENT, LATE, PRESENT, AttendanceDtos, AttendanceItem, AttendanceOverview, CourseAttendanceSummary (+1 more)

### Community 55 - "Resource"
Cohesion: 0.06
Nodes (18): ResourceType, EXERCISE, FILE, LINK, OTHER, PDF, PRESENTATION, TEXT (+10 more)

### Community 56 - "UserRepository"
Cohesion: 0.12
Nodes (6): AuthenticationController, ClassFlowUserDetailsService, AuthResponse, LoginRequest, UserRepository, AuthenticationControllerTest

### Community 58 - ".create"
Cohesion: 0.18
Nodes (5): AdminTeacherService, AdminUserRepository, CreateTeacherRequest, AdminTeacherPersistenceTest, AdminTeacherServiceTest

### Community 60 - "Role"
Cohesion: 0.19
Nodes (6): AdminUserProfileResponse, TeacherCreatedResponse, Role, ADMIN, STUDENT, TEACHER

### Community 63 - ".week"
Cohesion: 0.22
Nodes (5): StudentTimetableController, StudentTimetableService, TimetableDtos, SessionItem, WeekResponse

### Community 67 - "AdminTimetableService"
Cohesion: 0.16
Nodes (11): AdminTimetableController, AdminTimetableDtos, ClassOption, CourseOption, FiliereOption, OptionsResponse, SessionItem, SessionRequest (+3 more)

### Community 71 - "NotificationType"
Cohesion: 0.20
Nodes (9): NotificationType, COURSE_CONTENT, DEADLINE_REMINDER, GRADE_PUBLISHED, NEW_ANNOUNCEMENT, NEW_ASSIGNMENT, NEW_MESSAGE, SCHEDULE_CHANGE (+1 more)

### Community 72 - "org.springframework.security.core.Authentication"
Cohesion: 0.13
Nodes (11): StudentPortalController, PasswordRequest, ProfileRequest, StudentPortalService, NotificationDto, PasswordUpdate, ProfileDto, ProfileUpdate (+3 more)

### Community 73 - "session"
Cohesion: 0.20
Nodes (10): http-only, same-site, secure, max-file-size, max-request-size, multipart, session, cookie (+2 more)

### Community 75 - "application.yml"
Cohesion: 0.25
Nodes (7): app, frontend-url, mail, from, server, port, servlet

### Community 76 - "jpa"
Cohesion: 0.25
Nodes (8): ddl-auto, jdbc, time_zone, hibernate, open-in-view, properties, hibernate, jpa

### Community 80 - ".submit"
Cohesion: 0.40
Nodes (3): SubmissionDtos, SubmissionDto, SubmitRequest

### Community 81 - "spring"
Cohesion: 0.33
Nodes (6): name, enabled, locations, spring, application, flyway

### Community 82 - "smtp"
Cohesion: 0.33
Nodes (6): properties, smtp, mail, auth, starttls, enable

### Community 88 - "datasource"
Cohesion: 0.40
Nodes (5): driver-class-name, password, url, username, datasource

### Community 89 - "web"
Cohesion: 0.40
Nodes (5): web, include, management, endpoints, exposure

### Community 90 - "mail"
Cohesion: 0.40
Nodes (5): host, password, port, username, mail

### Community 91 - ".correctionRetainsOriginalTimestampAndAddsModificationTimestamp"
Cohesion: 0.15
Nodes (6): AttendanceRecord, TeacherAttendanceDtos, AttendanceEntry, RosterEntry, SaveAttendanceRequest, SessionRoster

### Community 95 - "StudentCourseTaskCompletion"
Cohesion: 0.16
Nodes (5): StudentCourseService, CourseTaskRepository, StudentCourseTaskCompletion, StudentCourseTaskCompletionRepository, StudentCourseTaskService

### Community 103 - "rxjs"
Cohesion: 0.19
Nodes (3): CoursesComponent, RequestDocumentsComponent, rxjs

### Community 104 - "org.junit.jupiter.api.Test"
Cohesion: 0.12
Nodes (4): BackendSpringbootApplicationTests, FileStorageServiceTest, StudentPortalServiceTest, MustChangePasswordFilterTest

### Community 113 - "CurrentTeacher"
Cohesion: 0.13
Nodes (3): CurrentTeacher, TeacherAttendanceController, TeacherCourseTaskController

## Knowledge Gaps
- **27 isolated node(s):** `com.classflow:backend-springboot`, `GRADED`, `IN_REVIEW`, `LATE`, `SUBMITTED` (+22 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 522 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **54 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `User` connect `User` to `User.java`, `org.springframework.security.access.prepost.PreAuthorize`, `.getEmail`, `list`, `TimetableSession`, `org.springframework.jdbc.core.JdbcTemplate`, `org.junit.jupiter.api.Test`, `.findByEmailIgnoreCaseAndDeletedAtIsNull`, `CourseRepository`, `.detail`, `Submission`, `.require`, `Assignment`, `AdminUserServiceTest`, `.updateStudentAccount`, `AdminAnnouncementController`, `User.java`, `CourseTask`, `StudentExtendedService`, `AdminUserServiceTest.java`, `org.springframework.security.crypto.password.PasswordEncoder`, `TimetableSessionRepository`, `TeacherCourseController`, `CurrentStudent`, `AssignmentStatus`, `AdminTimetableServiceTest`, `.detail`, `.list`, `AssignmentAttachment`, `org.springframework.transaction.annotation.Transactional`, `AttendanceStatus`, `Resource`, `UserRepository`, `.create`, `Role`, `.week`, `AcademicClass`, `org.springframework.security.core.Authentication`, `.correctionRetainsOriginalTimestampAndAddsModificationTimestamp`, `StudentCourseTaskCompletion`, `org.junit.jupiter.api.Test`, `ConflictException`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **What connects `com.classflow:backend-springboot`, `GRADED`, `IN_REVIEW` to the rest of the system?**
  _27 weakly-connected nodes found - possible missing edges._
- **Should `@angular/core` be split into smaller, more focused modules?**
  _Cohesion score 0.12912912912912913 - nodes in this community are weakly interconnected._
- **Why does `Course` connect `User` to `ClassGroup`, `AcademicClass`, `CourseTask`, `AdminUserServiceTest.java`, `list`, `Role`, `TimetableSession`, `.detail`, `org.junit.jupiter.api.Test`, `AdminTimetableServiceTest`, `AssignmentAttachment`, `Resource`, `CourseRepository`, `AttendanceStatus`, `.correctionRetainsOriginalTimestampAndAddsModificationTimestamp`, `Assignment`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `app.routes.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.146218487394958 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `StudentLayoutComponent`, `app.routes.ts`, `user-list.component.ts`, `@angular/router`, `package.json`, `rxjs`, `filiere-management.component.ts`, `TeacherApiService`, `filiere-management.component.ts`, `timetable.component.ts`, `admin-timetable.component.ts`, `app.config.ts`, `StudentApiService`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `AuthenticationConfig.java` be split into smaller, more focused modules?**
  _Cohesion score 0.06968641114982578 - nodes in this community are weakly interconnected._