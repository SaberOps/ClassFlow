# Graph Report - ClassFlow  (2026-12-08)

## Corpus Check
- 274 files · ~80,584 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 30 file(s) not represented in the graph (top: .css 9, .scss 6, (none) 5)

## Summary
- 2564 nodes · 7936 edges · 146 communities (61 shown, 85 thin omitted)
- Extraction: 81% EXTRACTED · 19% INFERRED · 0% AMBIGUOUS · INFERRED: 1509 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `82f716a9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ForgotPasswordComponent
- @angular/core
- .detail
- user-list.component.ts
- StudentPortalService
- @angular/core
- package.json
- options
- FiliereManagementComponent
- .require
- TimetableSessionRepository
- StudentExtendedService
- AdminAcademicService
- org.junit.jupiter.api.Test
- TeacherApiService
- org.springframework.data.jpa.repository.Query
- StudentCourseTaskCompletion
- .create
- AdminTimetableComponent
- com.classflow.backendspringboot.user.User
- UserRepository
- .list
- Submission
- EnrollmentRepository
- with
- PasswordResetService.java
- list
- CoursesComponent
- TeacherCourseServiceTest
- TeacherNotificationsComponent
- AdminTimetableServiceTest
- TeacherAssignmentService
- AdminRequestDocumentService
- ClassGroup
- StudentTimetableService
- Course
- PasswordResetToken
- Assignment
- org.junit.jupiter.api.Test
- TeacherCoursesComponent
- AdminTimetableService
- notblank
- filiere-management.component.ts
- .createStudent
- org.springframework.stereotype.Service
- TimetableSession
- .updateStudentAccount
- FileStorageService
- UserListComponent
- com.classflow.backendspringboot.user.User
- org.springframework.security.access.prepost.PreAuthorize
- TeacherTimetableComponent
- Resource
- TeacherAssignmentServiceTest
- TimetableDateRange
- .setRole
- AdminAnnouncementsComponent
- AdminAcademicServiceTest
- teacher-create.component.ts
- admin-timetable.component.ts
- .options
- AcademicClass
- CourseTask
- AttendanceComponent
- TeacherMessageService
- .list
- NotificationType
- session
- TeacherAttendanceComponent
- application.yml
- jpa
- admin-timetable.service.ts
- TimetableComponent
- @angular/router
- spring
- smtp
- NotificationsComponent
- ClassResponse
- com.classflow.backendspringboot.user.UserRepository
- Role
- BackendSpringbootApplication.java
- datasource
- web
- student-layout.component.ts
- StudentSubmissionServiceTest.java
- MessagesComponent
- org.springframework.security.core.Authentication
- ProfileComponent
- instant
- workspace.globals.yaml
- workspace
- TeacherPortalService
- TeacherMessagesComponent
- com.classflow:backend-springboot
- EmailService
- ResourceType
- TeacherAssignmentsComponent
- ApiExceptionHandler.java
- CourseTask
- UserEditDialogComponent
- AssignmentAttachment
- AdminAnnouncementService
- TeacherCourseService
- MustChangePasswordFilter.java
- .correctionRetainsOriginalTimestampAndAddsModificationTimestamp
- StudentCourseServiceTest
- AdminRequestDocumentService
- CorsConfig.java
- AdminAcademicController
- request-documents.component.ts
- StudentLayoutComponent
- AssignmentsComponent
- DashboardComponent
- cookie
- app.routes.ts
- FeedComponent
- ResetPasswordComponent
- TeachersComponent
- .generate
- TeacherProfileComponent
- ConfirmDialogComponent
- GradesComponent
- TeacherChangePasswordComponent

## God Nodes (most connected - your core abstractions)
1. `User` - 146 edges
2. `Course` - 72 edges
3. `@angular/core` - 72 edges
4. `TimetableSession` - 54 edges
5. `AdminAcademicService` - 52 edges
6. `StudentApiService` - 47 edges
7. `TeacherApiService` - 43 edges
8. `@angular/common` - 43 edges
9. `@angular/router` - 42 edges
10. `NotFoundException` - 41 edges

## Surprising Connections (you probably didn't know these)
- `DemoUser` --references--> `Role`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/config/LocalDemoUserInitializer.java → backend-springboot/src/main/java/com/classflow/backendspringboot/user/Role.java
- `AdminTimetableController` --references--> `AdminTimetableService`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableController.java → backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java
- `AdminTimetableServiceTest` --references--> `AdminTimetableService`  [EXTRACTED]
  backend-springboot/src/test/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableServiceTest.java → backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java
- `AdminTimetableServiceTest` --references--> `ScheduleChangeNotificationService`  [EXTRACTED]
  backend-springboot/src/test/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableServiceTest.java → backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/ScheduleChangeNotificationService.java
- `Assignment` --references--> `Course`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/student/assignment/Assignment.java → backend-springboot/src/main/java/com/classflow/backendspringboot/student/course/Course.java

## Import Cycles
- None detected.

## Communities (146 total, 85 thin omitted)

### Community 1 - "@angular/core"
Cohesion: 0.07
Nodes (18): StudentApiService, CourseDetailComponent, AbsenceJustification, AssignmentDetail, AssignmentListItem, AssignmentStatus, AttendanceOverview, AttendanceStatus (+10 more)

### Community 2 - ".detail"
Cohesion: 0.22
Nodes (7): CourseDtos, AssignmentBrief, CourseDetail, CourseSummary, ResourceBrief, TaskBrief, TeacherInfo

### Community 3 - "user-list.component.ts"
Cohesion: 0.14
Nodes (12): AdminUserService, apiErrorMessage(), PendingAction, StatusFilter, AdminUserProfile, PageResponse, Role, ROLE_LABELS (+4 more)

### Community 4 - "StudentPortalService"
Cohesion: 0.10
Nodes (12): StudentPortalController, PasswordRequest, ProfileRequest, StudentPortalService, NotificationDto, PasswordUpdate, ProfileDto, ProfileUpdate (+4 more)

### Community 5 - "@angular/core"
Cohesion: 0.10
Nodes (15): AuthResponse, AuthService, homePathForRole(), UserRole, adminGuard(), runGuard(), studentGuard(), runGuard() (+7 more)

### Community 6 - "package.json"
Cohesion: 0.06
Nodes (42): dependencies, @angular/common@^19.2.0, @angular/compiler@^19.2.0, @angular/core@^19.2.0, @angular/forms@^19.2.0, @angular/platform-browser@^19.2.0, @angular/platform-browser-dynamic@^19.2.0, @angular/router@^19.2.0 (+34 more)

### Community 8 - "options"
Cohesion: 0.05
Nodes (46): build, extract-i18n, serve, test, builder, configurations, defaultConfiguration, options (+38 more)

### Community 10 - ".require"
Cohesion: 0.18
Nodes (4): TeacherCourseController, ContentRequest, CreateCourseRequest, ResourceItem

### Community 11 - "TimetableSessionRepository"
Cohesion: 0.14
Nodes (7): StudentTimetableService, TimetableSessionRepository, TeacherAttendanceController, TeacherAttendanceDtos, RosterEntry, SessionRoster, TeacherAttendanceService

### Community 12 - "StudentExtendedService"
Cohesion: 0.15
Nodes (9): StudentExtendedController, JustificationRequest, MessageRequest, StudentExtendedService, FeedItemDto, JustificationDto, JustificationRequest, MessageDto (+1 more)

### Community 13 - "AdminAcademicService"
Cohesion: 0.15
Nodes (11): AdminCourseRequest, AdminAcademicService, AcademicClassOption, AdminCourseItem, AdminCourseRequest, AssignedClassOption, CourseAssignmentOptions, CourseAssignmentResponse (+3 more)

### Community 14 - "org.junit.jupiter.api.Test"
Cohesion: 0.11
Nodes (4): AdminAcademicControllerTest, AdminAnnouncementControllerTest, FileStorageServiceTest, AdminTeacherControllerTest

### Community 18 - ".create"
Cohesion: 0.11
Nodes (7): AdminTeacherService, AdminUserRepository, CreateTeacherRequest, BackendSpringbootApplicationTests, AdminTeacherPersistenceTest, AdminTeacherServiceTest, AdminUserPersistenceTest

### Community 22 - "UserRepository"
Cohesion: 0.09
Nodes (6): LocalDemoUserInitializer, DemoUser, ClassFlowUserDetailsService, UserRepository, LocalDemoUserInitializerTest, ClassFlowUserDetailsServiceTest

### Community 25 - "EnrollmentRepository"
Cohesion: 0.15
Nodes (14): EnrollmentRepository, AssignmentAttachmentRepository, AssignmentRepository, StudentAssignmentService, AttendanceRecordRepository, StudentAttendanceService, StudentCourseService, CourseTaskRepository (+6 more)

### Community 26 - "with"
Cohesion: 0.08
Nodes (29): defaults, name, runs-on, steps, run, defaults, name, runs-on (+21 more)

### Community 33 - "TeacherAssignmentService"
Cohesion: 0.15
Nodes (10): TeacherAssignmentController, AssignmentRequest, AttachmentRequest, TeacherAssignmentService, AssignmentDetail, AssignmentItem, AssignmentRequest, AttachmentItem (+2 more)

### Community 34 - "AdminRequestDocumentService"
Cohesion: 0.15
Nodes (6): AdminRequestDocumentController, RequestDocumentRequest, AdminRequestDocumentService, Content, RequestDocumentItem, RequestDocumentRequest

### Community 36 - "StudentTimetableService"
Cohesion: 0.10
Nodes (6): StudentTimetableController, TimetableDtos, RangeResponse, SessionItem, WeekResponse, TeacherTimetableController

### Community 37 - "Course"
Cohesion: 0.15
Nodes (6): CourseAssignmentRequest, AttendanceDtos, AttendanceItem, AttendanceOverview, CourseAttendanceSummary, Course

### Community 38 - "PasswordResetToken"
Cohesion: 0.14
Nodes (3): PasswordResetToken, PasswordResetTokenRepository, PasswordResetServiceTest

### Community 40 - "org.junit.jupiter.api.Test"
Cohesion: 0.12
Nodes (4): AdminUserService, UpdateUserRequest, UserResponse, AdminUserServiceTest

### Community 43 - "notblank"
Cohesion: 0.09
Nodes (6): CreateNameRequest, ForgotPasswordRequest, CurrentTeacher, UpdateStatusRequest, LoginRequest, AuthControllerTest

### Community 44 - "filiere-management.component.ts"
Cohesion: 0.09
Nodes (9): AcademicAdminService, AdminCatalogCourse, CourseAssignmentClass, CourseAssignmentCourse, CourseAssignmentTeacher, AcademicClass, AcademicStudent, Filiere (+1 more)

### Community 46 - "org.springframework.stereotype.Service"
Cohesion: 0.09
Nodes (3): ConflictException, StudentNotificationScheduler, StudentNotificationSchedulerTest

### Community 48 - ".updateStudentAccount"
Cohesion: 0.14
Nodes (3): TransferStudentClassRequest, UpdateStudentLoginRequest, Student

### Community 49 - "FileStorageService"
Cohesion: 0.20
Nodes (4): FileController, FileStorageService, FileDownload, StoredFile

### Community 51 - "com.classflow.backendspringboot.user.User"
Cohesion: 0.12
Nodes (4): ScheduleChangeNotificationServiceTest, StudentResourceServiceTest, StudentTimetableServiceTest, TeacherTimetableServiceTest

### Community 52 - "org.springframework.security.access.prepost.PreAuthorize"
Cohesion: 0.14
Nodes (7): CurrentStudent, StudentAttendanceController, StudentCourseController, StudentCourseTaskController, CompletionRequest, CompletionResponse, StudentResourceController

### Community 57 - "TimetableDateRange"
Cohesion: 0.16
Nodes (3): TimetableDateRange, TeacherTimetableService, TimetableDateRangeTest

### Community 58 - ".setRole"
Cohesion: 0.16
Nodes (6): AuthenticationConfig, User, FileAccessPersistenceTest, AuthenticationConfigTest, AuthenticationAttemptPersistenceTest, MustChangePasswordFilterTest

### Community 61 - "teacher-create.component.ts"
Cohesion: 0.23
Nodes (5): AdminTeacherService, teacherApiErrorMessage(), TeacherCreateComponent, CreateTeacherRequest, TeacherCreatedResponse

### Community 62 - "admin-timetable.component.ts"
Cohesion: 0.23
Nodes (14): DayGroup, emptyDraft(), MAX_SESSION_INSTANT, MIN_SESSION_INSTANT, SessionDraft, calendarDates(), DatedTimetableSession, parseLocalDate() (+6 more)

### Community 63 - ".options"
Cohesion: 0.21
Nodes (10): AdminTimetableDtos, ClassOption, CourseOption, FiliereOption, OptionsResponse, RangeResponse, SessionItem, SessionRequest (+2 more)

### Community 68 - "TeacherMessageService"
Cohesion: 0.25
Nodes (4): TeacherMessageController, ReplyRequest, TeacherMessageService, MessageDto

### Community 71 - "NotificationType"
Cohesion: 0.20
Nodes (9): NotificationType, COURSE_CONTENT, DEADLINE_REMINDER, GRADE_PUBLISHED, NEW_ANNOUNCEMENT, NEW_ASSIGNMENT, NEW_MESSAGE, SCHEDULE_CHANGE (+1 more)

### Community 73 - "session"
Cohesion: 0.22
Nodes (9): max-file-size, max-request-size, server, port, servlet, multipart, session, timeout (+1 more)

### Community 75 - "application.yml"
Cohesion: 0.22
Nodes (8): app, frontend-url, mail, classflow, institutional-email-domain, login-lock-duration-seconds, max-login-attempts, from

### Community 76 - "jpa"
Cohesion: 0.25
Nodes (8): ddl-auto, jdbc, time_zone, hibernate, open-in-view, properties, hibernate, jpa

### Community 77 - "admin-timetable.service.ts"
Cohesion: 0.13
Nodes (7): AdminTimetableOptions, AdminTimetableService, TimetableClassOption, TimetableCourseOption, TimetableFiliereOption, TimetableSessionPayload, TimetableTeacherOption

### Community 80 - "@angular/router"
Cohesion: 0.11
Nodes (9): AppComponent, appConfig, routes, csrfInterceptor(), readCookie(), ADMIN_USERS_ROUTES, StudentChangePasswordComponent, AdminLayoutComponent (+1 more)

### Community 81 - "spring"
Cohesion: 0.33
Nodes (6): name, enabled, locations, spring, application, flyway

### Community 82 - "smtp"
Cohesion: 0.18
Nodes (11): host, password, port, properties, smtp, username, mail, auth (+3 more)

### Community 84 - "ClassResponse"
Cohesion: 0.33
Nodes (3): ClassResponse, FiliereResponse, StudentResponse

### Community 86 - "Role"
Cohesion: 0.14
Nodes (7): AdminUserProfileResponse, TeacherCreatedResponse, AuthResponse, Role, ADMIN, STUDENT, TEACHER

### Community 88 - "datasource"
Cohesion: 0.40
Nodes (5): driver-class-name, password, url, username, datasource

### Community 89 - "web"
Cohesion: 0.40
Nodes (5): web, include, management, endpoints, exposure

### Community 90 - "student-layout.component.ts"
Cohesion: 0.20
Nodes (3): TeacherLayoutComponent, CfIconComponent, CfIconName

### Community 91 - "StudentSubmissionServiceTest.java"
Cohesion: 0.35
Nodes (3): StudentSubmissionService, SubmissionRepository, StudentSubmissionServiceTest

### Community 100 - "instant"
Cohesion: 0.12
Nodes (14): AssignmentStatus, GRADED, IN_REVIEW, LATE, SUBMITTED, TODO, AssignmentDtos, AssignmentDetail (+6 more)

### Community 103 - "TeacherPortalService"
Cohesion: 0.12
Nodes (9): TeacherPortalController, PasswordRequest, ProfileRequest, TeacherPortalService, NotificationDto, PasswordUpdate, ProfileDto, ProfileUpdate (+1 more)

### Community 104 - "TeacherMessagesComponent"
Cohesion: 0.15
Nodes (7): scripts, build, ng, start, test, watch, TeacherMessagesComponent

### Community 107 - "ResourceType"
Cohesion: 0.17
Nodes (9): ResourceType, EXERCISE, FILE, LINK, OTHER, PDF, PRESENTATION, TEXT (+1 more)

### Community 110 - "CourseTask"
Cohesion: 0.15
Nodes (5): NotFoundException, TeacherCourseTaskController, TaskRequest, TeacherCourseTaskService, TaskItem

### Community 113 - "AdminAnnouncementService"
Cohesion: 0.16
Nodes (4): AdminAnnouncementController, AnnouncementRequest, AdminAnnouncementService, AnnouncementSummary

### Community 114 - "TeacherCourseService"
Cohesion: 0.18
Nodes (4): TeacherCourseService, CourseItem, CourseRequest, StudentItem

### Community 118 - ".correctionRetainsOriginalTimestampAndAddsModificationTimestamp"
Cohesion: 0.11
Nodes (8): AttendanceStatus, ABSENT, LATE, PRESENT, AttendanceRecord, AttendanceEntry, SaveAttendanceRequest, TeacherAttendanceServiceTest

### Community 126 - "AdminAcademicController"
Cohesion: 0.09
Nodes (9): AdminAcademicController, CourseAssignmentRequest, IndividualEnrollmentRequest, AdminTimetableController, AuthController, ResetPasswordRequest, AdminTeacherController, AdminUserController (+1 more)

### Community 127 - "request-documents.component.ts"
Cohesion: 0.16
Nodes (3): AdminRequestDocumentsComponent, RequestDocumentsComponent, RequestDocument

### Community 131 - "cookie"
Cohesion: 0.50
Nodes (4): http-only, same-site, secure, cookie

### Community 132 - "app.routes.ts"
Cohesion: 0.10
Nodes (23): TeacherAssignmentDetail, TeacherCourse, TeacherCourseStudent, TeacherCourseTask, TeacherMessage, TeacherNotification, TeacherProfile, TeacherResource (+15 more)

## Knowledge Gaps
- **27 isolated node(s):** `GRADED`, `IN_REVIEW`, `LATE`, `SUBMITTED`, `TODO` (+22 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 567 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **85 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `User` connect `.setRole` to `.detail`, `StudentPortalService`, `TimetableSessionRepository`, `StudentExtendedService`, `org.springframework.data.jpa.repository.Query`, `StudentCourseTaskCompletion`, `.listByCourse`, `.create`, `User`, `UserRepository`, `.list`, `Submission`, `EnrollmentRepository`, `list`, `AdminTimetableServiceTest`, `TeacherAssignmentService`, `Course`, `PasswordResetToken`, `org.junit.jupiter.api.Test`, `notblank`, `.createStudent`, `org.springframework.stereotype.Service`, `TimetableSession`, `.updateStudentAccount`, `com.classflow.backendspringboot.user.User`, `Resource`, `TeacherAssignmentServiceTest`, `AcademicClass`, `TeacherMessageService`, `instant`, `.toDto`, `Role`, `org.springframework.security.core.Authentication`, `instant`, `TeacherPortalService`, `CourseTask`, `AdminAnnouncementService`, `.correctionRetainsOriginalTimestampAndAddsModificationTimestamp`, `AuthenticationControllerTest.java`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **What connects `GRADED`, `IN_REVIEW`, `LATE` to the rest of the system?**
  _27 weakly-connected nodes found - possible missing edges._
- **Should `@angular/core` be split into smaller, more focused modules?**
  _Cohesion score 0.06810035842293907 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `app.routes.ts` to `@angular/core`, `user-list.component.ts`, `@angular/core`, `package.json`, `filiere-management.component.ts`, `admin-timetable.service.ts`, `ConfirmDialogComponent`, `@angular/router`, `CoursesComponent`, `student-layout.component.ts`, `teacher-create.component.ts`, `admin-timetable.component.ts`, `request-documents.component.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `user-list.component.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `Course` connect `Course` to `.detail`, `.enrollInClassCourses`, `AdminAcademicService`, `TeacherCourseServiceTest`, `AdminTimetableServiceTest`, `TeacherAssignmentService`, `ClassGroup`, `Assignment`, `.createStudent`, `org.springframework.stereotype.Service`, `TimetableSession`, `com.classflow.backendspringboot.user.User`, `Resource`, `TeacherAssignmentServiceTest`, `.setRole`, `AdminAcademicServiceTest`, `AcademicClass`, `CourseTask`, `instant`, `.toDto`, `CourseTask`, `TeacherCourseService`, `.correctionRetainsOriginalTimestampAndAddsModificationTimestamp`, `StudentCourseServiceTest`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `StudentPortalService` be split into smaller, more focused modules?**
  _Cohesion score 0.09634551495016612 - nodes in this community are weakly interconnected._