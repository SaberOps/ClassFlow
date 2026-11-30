# Graph Report - ClassFlow  (2026-11-29)

## Corpus Check
- 247 files · ~60,980 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 26 file(s) not represented in the graph (top: .css 8, .scss 6, (none) 5)

## Summary
- 2210 nodes · 6611 edges · 125 communities (59 shown, 66 thin omitted)
- Extraction: 84% EXTRACTED · 16% INFERRED · 0% AMBIGUOUS · INFERRED: 1058 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5f6de70c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- @angular/forms
- app.routes.ts
- AuthenticationConfig.java
- user-list.component.ts
- User.java
- @angular/router
- package.json
- AdminTeacherControllerTest.java
- options
- FiliereManagementComponent
- @angular/common
- UserListComponent
- list
- shiftTimetableDate
- TimetableSession
- org.springframework.jdbc.core.JdbcTemplate
- org.junit.jupiter.api.Test
- TeacherAssignmentController
- .findByEmailIgnoreCaseAndDeletedAtIsNull
- AdminTimetableComponent
- Course
- CourseRepository
- Submission
- .require
- with
- FileStorageService
- Assignment
- AdminUserServiceTest
- org.springframework.security.access.prepost.PreAuthorize
- .updateStudentAccount
- AdminAnnouncementController
- TeacherTimetableController
- ClassGroup
- CourseTask
- StudentExtendedService
- AdminUserServiceTest.java
- StudentPortalService
- TimetableSessionRepository
- TeacherCoursesComponent
- TeacherCourseController
- CurrentStudent
- filiere-management.component.ts
- AssignmentStatus
- TeacherProfileComponent
- .apply
- .detail
- admin-timetable.component.ts
- .list
- AssignmentAttachment
- User
- app.config.ts
- .overview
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
- .options
- AcademicClass
- TeacherAssignmentsComponent
- NotificationType
- org.springframework.security.core.Authentication
- session
- TeacherAttendanceComponent
- application.yml
- jpa
- AdminAcademicController
- TeacherTimetableComponent
- AdminTimetableServiceTest
- .submit
- spring
- smtp
- NotificationsComponent
- TimetableComponent
- TeacherNotificationsComponent
- AssignmentStatus
- BackendSpringbootApplication.java
- datasource
- web
- mail
- .correctionRetainsOriginalTimestampAndAddsModificationTimestamp
- MessagesComponent
- ProfileComponent
- StudentApiService
- EnrollmentRepository
- teacher-create.component.ts
- MustChangePasswordFilter.java
- AssignmentDetailComponent
- AuthenticationConfigTest.java
- Department
- workspace.globals.yaml
- workspace
- CoursesComponent
- com.classflow:backend-springboot
- MethodSecurityConfig
- StudentNotificationScheduler.java
- GradesComponent
- ApiExceptionHandler.java
- AdminAcademicService
- .detail
- TeacherAttendanceService
- Enrollment
- UserEditDialogComponent
- jakarta.servlet.http.HttpServletRequest
- AdminTimetableService
- scripts
- .list
- UserProfileDialogComponent
- StudentChangePasswordComponent

## God Nodes (most connected - your core abstractions)
1. `User` - 228 edges
2. `Course` - 73 edges
3. `NotFoundException` - 69 edges
4. `@angular/core` - 63 edges
5. `TimetableSession` - 62 edges
6. `EnrollmentRepository` - 52 edges
7. `UserRepository` - 50 edges
8. `Role` - 47 edges
9. `StudentApiService` - 44 edges
10. `Assignment` - 40 edges

## Surprising Connections (you probably didn't know these)
- `AdminTimetableController` --references--> `AdminTimetableService`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableController.java → backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java
- `AttendanceRecord` --references--> `TimetableSession`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/student/attendance/AttendanceRecord.java → backend-springboot/src/main/java/com/classflow/backendspringboot/student/timetable/TimetableSession.java
- `TimetableSessionRepository` --references--> `TimetableSession`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/student/timetable/TimetableSessionRepository.java → backend-springboot/src/main/java/com/classflow/backendspringboot/student/timetable/TimetableSession.java
- `Enrollment` --references--> `Course`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/academic/enrollment/Enrollment.java → backend-springboot/src/main/java/com/classflow/backendspringboot/student/course/Course.java
- `Assignment` --references--> `Course`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/student/assignment/Assignment.java → backend-springboot/src/main/java/com/classflow/backendspringboot/student/course/Course.java

## Import Cycles
- None detected.

## Communities (125 total, 66 thin omitted)

### Community 0 - "@angular/forms"
Cohesion: 0.11
Nodes (7): Announcement, ForgotPasswordComponent, ApiMessage, PasswordResetService, ResetPasswordComponent, TeacherChangePasswordComponent, @angular/forms

### Community 1 - "app.routes.ts"
Cohesion: 0.15
Nodes (19): CourseDetailComponent, AbsenceJustification, AssignmentDetail, AssignmentListItem, AssignmentStatus, AttendanceOverview, AttendanceStatus, CourseDetail (+11 more)

### Community 3 - "user-list.component.ts"
Cohesion: 0.14
Nodes (12): AdminUserService, apiErrorMessage(), PendingAction, StatusFilter, AdminUserProfile, PageResponse, Role, ROLE_LABELS (+4 more)

### Community 4 - "User.java"
Cohesion: 0.07
Nodes (9): AuthController, ForgotPasswordRequest, ResetPasswordRequest, PasswordResetToken, PasswordResetTokenRepository, EmailService, PasswordResetService, TemporaryPasswordGenerator (+1 more)

### Community 5 - "@angular/router"
Cohesion: 0.08
Nodes (13): AuthResponse, AuthService, homePathForRole(), UserRole, adminGuard(), teacherGuard(), RequestDocumentsComponent, Login (+5 more)

### Community 6 - "package.json"
Cohesion: 0.06
Nodes (42): dependencies, @angular/common@^19.2.0, @angular/compiler@^19.2.0, @angular/core@^19.2.0, @angular/forms@^19.2.0, @angular/platform-browser@^19.2.0, @angular/platform-browser-dynamic@^19.2.0, @angular/router@^19.2.0 (+34 more)

### Community 7 - "AdminTeacherControllerTest.java"
Cohesion: 0.18
Nodes (3): AdminAcademicControllerTest, AdminAnnouncementControllerTest, AdminTeacherControllerTest

### Community 8 - "options"
Cohesion: 0.05
Nodes (46): build, extract-i18n, serve, test, builder, configurations, defaultConfiguration, options (+38 more)

### Community 10 - "@angular/common"
Cohesion: 0.06
Nodes (16): TeacherApiService, TeacherAssignmentDetail, TeacherCourse, TeacherCourseStudent, TeacherNotification, TeacherProfile, TeacherResource, TeacherResourceType (+8 more)

### Community 13 - "list"
Cohesion: 0.14
Nodes (3): AcademicClassRepository, FiliereRepository, PasswordResetUserRepository

### Community 16 - "org.springframework.jdbc.core.JdbcTemplate"
Cohesion: 0.23
Nodes (4): TeacherMessageController, ReplyRequest, TeacherMessageService, MessageDto

### Community 17 - "org.junit.jupiter.api.Test"
Cohesion: 0.17
Nodes (3): CreateStudentRequest, AdminAcademicServiceTest, BackendSpringbootApplicationTests

### Community 18 - "TeacherAssignmentController"
Cohesion: 0.16
Nodes (8): TeacherAssignmentController, AssignmentRequest, AttachmentRequest, GradeRequest, AssignmentDetail, AssignmentItem, AssignmentRequest, StudentWork

### Community 22 - "CourseRepository"
Cohesion: 0.21
Nodes (10): AssignmentAttachmentRepository, AssignmentRepository, StudentAssignmentController, StudentAssignmentService, StudentSubmissionService, SubmissionRepository, TeacherAssignmentService, AttachmentRequest (+2 more)

### Community 25 - ".require"
Cohesion: 0.18
Nodes (3): TeacherPortalController, PasswordRequest, ProfileRequest

### Community 26 - "with"
Cohesion: 0.08
Nodes (29): defaults, name, runs-on, steps, run, defaults, name, runs-on (+21 more)

### Community 27 - "FileStorageService"
Cohesion: 0.13
Nodes (5): FileController, FileStorageService, FileDownload, StoredFile, FileStorageServiceTest

### Community 29 - "AdminUserServiceTest"
Cohesion: 0.12
Nodes (3): AdminUserService, UpdateUserRequest, AdminUserServiceTest

### Community 30 - "org.springframework.security.access.prepost.PreAuthorize"
Cohesion: 0.17
Nodes (7): AdminTimetableController, StudentAttendanceController, AdminTeacherController, AdminUserController, TemporaryPasswordResponse, UpdateStatusRequest, UserResponse

### Community 31 - ".updateStudentAccount"
Cohesion: 0.24
Nodes (3): UpdateStudentLoginRequest, Student, StudentRepository

### Community 32 - "AdminAnnouncementController"
Cohesion: 0.19
Nodes (4): AdminAnnouncementController, AnnouncementRequest, AdminAnnouncementService, AnnouncementSummary

### Community 36 - "CourseTask"
Cohesion: 0.07
Nodes (6): CourseTask, StudentCourseTaskCompletion, TeacherCourseTaskController, TaskRequest, TeacherCourseTaskService, TaskItem

### Community 37 - "StudentExtendedService"
Cohesion: 0.18
Nodes (7): StudentExtendedController, JustificationRequest, StudentExtendedService, FeedItemDto, JustificationDto, JustificationRequest, MessageRequest

### Community 38 - "AdminUserServiceTest.java"
Cohesion: 0.12
Nodes (3): StudentResourceServiceTest, StudentTimetableServiceTest, ClassFlowUserDetailsServiceTest

### Community 39 - "StudentPortalService"
Cohesion: 0.18
Nodes (7): StudentPortalService, NotificationDto, PasswordUpdate, ProfileDto, ProfileUpdate, TeacherDto, UnreadCount

### Community 42 - "TeacherCourseController"
Cohesion: 0.13
Nodes (8): CurrentTeacher, TeacherCourseController, ContentRequest, CreateCourseRequest, CourseItem, CourseRequest, ResourceItem, StudentItem

### Community 43 - "CurrentStudent"
Cohesion: 0.13
Nodes (6): CurrentStudent, StudentCourseController, StudentCourseTaskController, CompletionRequest, CompletionResponse, StudentResourceController

### Community 44 - "filiere-management.component.ts"
Cohesion: 0.14
Nodes (8): AcademicAdminService, CourseAssignmentClass, CourseAssignmentCourse, CourseAssignmentTeacher, AcademicClass, AcademicStudent, Filiere, DeleteAction

### Community 45 - "AssignmentStatus"
Cohesion: 0.22
Nodes (6): AssignmentDtos, AssignmentDetail, AssignmentListItem, AttachmentDto, GradeItem, SubmissionView

### Community 48 - ".detail"
Cohesion: 0.30
Nodes (6): CourseDtos, AssignmentBrief, CourseDetail, ResourceBrief, TaskBrief, TeacherInfo

### Community 49 - "admin-timetable.component.ts"
Cohesion: 0.16
Nodes (17): DayGroup, emptyDraft(), SessionDraft, AdminTimetableOptions, AdminTimetableSession, TimetableClassOption, TimetableCourseOption, TimetableFiliereOption (+9 more)

### Community 52 - "User"
Cohesion: 0.08
Nodes (11): ConflictException, NotFoundException, MessageRequest, MessageDto, TeacherPortalService, NotificationDto, PasswordUpdate, ProfileDto (+3 more)

### Community 53 - "app.config.ts"
Cohesion: 0.10
Nodes (9): AppComponent, appConfig, routes, csrfInterceptor(), readCookie(), ADMIN_USERS_ROUTES, TeacherLayoutComponent, @angular/router (+1 more)

### Community 54 - ".overview"
Cohesion: 0.52
Nodes (4): AttendanceDtos, AttendanceItem, AttendanceOverview, CourseAttendanceSummary

### Community 55 - "Resource"
Cohesion: 0.08
Nodes (12): ResourceType, EXERCISE, FILE, LINK, OTHER, PDF, PRESENTATION, TEXT (+4 more)

### Community 56 - "UserRepository"
Cohesion: 0.13
Nodes (5): AuthenticationController, UserRepository, StudentPortalServiceTest, AuthenticationControllerTest, MustChangePasswordFilterTest

### Community 58 - ".create"
Cohesion: 0.21
Nodes (5): AdminTeacherService, AdminUserRepository, CreateTeacherRequest, AdminTeacherPersistenceTest, AdminTeacherServiceTest

### Community 60 - "Role"
Cohesion: 0.13
Nodes (9): LocalDemoUserInitializer, DemoUser, AdminUserProfileResponse, TeacherCreatedResponse, AuthResponse, Role, ADMIN, STUDENT (+1 more)

### Community 63 - ".week"
Cohesion: 0.14
Nodes (5): StudentTimetableController, StudentTimetableService, TimetableDtos, SessionItem, WeekResponse

### Community 67 - ".options"
Cohesion: 0.28
Nodes (6): AdminTimetableDtos, ClassOption, CourseOption, FiliereOption, OptionsResponse, TeacherOption

### Community 68 - "AcademicClass"
Cohesion: 0.15
Nodes (3): AcademicClass, CreateNameRequest, Filiere

### Community 71 - "NotificationType"
Cohesion: 0.20
Nodes (9): NotificationType, COURSE_CONTENT, DEADLINE_REMINDER, GRADE_PUBLISHED, NEW_ANNOUNCEMENT, NEW_ASSIGNMENT, NEW_MESSAGE, SCHEDULE_CHANGE (+1 more)

### Community 72 - "org.springframework.security.core.Authentication"
Cohesion: 0.20
Nodes (4): StudentPortalController, PasswordRequest, ProfileRequest, RequestDocumentDto

### Community 73 - "session"
Cohesion: 0.20
Nodes (10): http-only, same-site, secure, max-file-size, max-request-size, multipart, session, cookie (+2 more)

### Community 75 - "application.yml"
Cohesion: 0.25
Nodes (7): app, frontend-url, mail, from, server, port, servlet

### Community 76 - "jpa"
Cohesion: 0.25
Nodes (8): ddl-auto, jdbc, time_zone, hibernate, open-in-view, properties, hibernate, jpa

### Community 77 - "AdminAcademicController"
Cohesion: 0.16
Nodes (6): AdminAcademicController, CourseAssignmentRequest, CourseAssignmentResponse, ClassResponse, FiliereResponse, StudentResponse

### Community 79 - "AdminTimetableServiceTest"
Cohesion: 0.19
Nodes (3): AdminTimetableService, ScheduleChangeNotificationService, AdminTimetableServiceTest

### Community 81 - "spring"
Cohesion: 0.33
Nodes (6): name, enabled, locations, spring, application, flyway

### Community 82 - "smtp"
Cohesion: 0.33
Nodes (6): properties, smtp, mail, auth, starttls, enable

### Community 86 - "AssignmentStatus"
Cohesion: 0.13
Nodes (7): AssignmentStatus, GRADED, IN_REVIEW, LATE, SUBMITTED, TODO, SubmissionDtos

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
Cohesion: 0.08
Nodes (13): AttendanceStatus, ABSENT, LATE, PRESENT, AttendanceRecord, AttendanceRecordRepository, StudentAttendanceService, TeacherAttendanceDtos (+5 more)

### Community 95 - "EnrollmentRepository"
Cohesion: 0.20
Nodes (10): EnrollmentRepository, CourseRepository, StudentCourseService, CourseTaskRepository, StudentCourseTaskCompletionRepository, StudentCourseTaskService, ResourceRepository, StudentResourceService (+2 more)

### Community 96 - "teacher-create.component.ts"
Cohesion: 0.23
Nodes (5): AdminTeacherService, teacherApiErrorMessage(), TeacherCreateComponent, CreateTeacherRequest, TeacherCreatedResponse

### Community 110 - "AdminAcademicService"
Cohesion: 0.42
Nodes (7): AdminAcademicService, AcademicClassOption, AssignedClassOption, CourseAssignmentOptions, CourseAssignmentRequest, CourseOption, TeacherOption

### Community 119 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, ng, start, test, watch

## Knowledge Gaps
- **27 isolated node(s):** `com.classflow:backend-springboot`, `GRADED`, `IN_REVIEW`, `LATE`, `SUBMITTED` (+22 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 521 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **66 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `User` connect `User` to `User.java`, `list`, `TimetableSession`, `org.springframework.jdbc.core.JdbcTemplate`, `org.junit.jupiter.api.Test`, `TeacherAssignmentController`, `.findByEmailIgnoreCaseAndDeletedAtIsNull`, `Course`, `CourseRepository`, `.detail`, `Submission`, `.require`, `Assignment`, `AdminUserServiceTest`, `.updateStudentAccount`, `AdminAnnouncementController`, `User.java`, `CourseTask`, `StudentExtendedService`, `AdminUserServiceTest.java`, `StudentPortalService`, `AssignmentStatus`, `.apply`, `.detail`, `.list`, `.overview`, `Resource`, `UserRepository`, `.create`, `Role`, `.week`, `AcademicClass`, `org.springframework.security.core.Authentication`, `.submit`, `AssignmentStatus`, `.correctionRetainsOriginalTimestampAndAddsModificationTimestamp`, `EnrollmentRepository`, `AuthenticationConfigTest.java`, `org.springframework.stereotype.Service`, `.detail`, `Enrollment`, `.list`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **What connects `com.classflow:backend-springboot`, `GRADED`, `IN_REVIEW` to the rest of the system?**
  _27 weakly-connected nodes found - possible missing edges._
- **Should `@angular/forms` be split into smaller, more focused modules?**
  _Cohesion score 0.1067193675889328 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `app.routes.ts` to `@angular/forms`, `teacher-create.component.ts`, `StudentLayoutComponent`, `user-list.component.ts`, `@angular/router`, `package.json`, `@angular/common`, `filiere-management.component.ts`, `admin-timetable.component.ts`, `app.config.ts`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `app.routes.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14743589743589744 - nodes in this community are weakly interconnected._
- **Why does `Course` connect `Course` to `list`, `TimetableSession`, `org.junit.jupiter.api.Test`, `CourseRepository`, `Assignment`, `ClassGroup`, `CourseTask`, `AdminUserServiceTest.java`, `.apply`, `User`, `Resource`, `.options`, `AcademicClass`, `AssignmentStatus`, `.correctionRetainsOriginalTimestampAndAddsModificationTimestamp`, `EnrollmentRepository`, `org.springframework.stereotype.Service`, `.detail`, `Enrollment`, `.list`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `AuthenticationConfig.java` be split into smaller, more focused modules?**
  _Cohesion score 0.12318840579710146 - nodes in this community are weakly interconnected._