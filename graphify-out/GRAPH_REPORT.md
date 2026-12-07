# Graph Report - ClassFlow  (2026-12-07)

## Corpus Check
- 274 files · ~78,262 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 29 file(s) not represented in the graph (top: .css 8, .scss 6, (none) 5)

## Summary
- 2549 nodes · 7899 edges · 129 communities (57 shown, 72 thin omitted)
- Extraction: 81% EXTRACTED · 19% INFERRED · 0% AMBIGUOUS · INFERRED: 1504 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `04816264`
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
- TeacherChangePasswordComponent
- org.springframework.security.access.prepost.PreAuthorize
- StudentExtendedService
- AdminAcademicService
- AuthenticationAttemptPersistenceTest.java
- TeacherApiService
- StudentCourseTaskCompletion
- .create
- User
- AdminTimetableComponent
- com.classflow.backendspringboot.user.User
- UserRepository
- .list
- Submission
- Course
- with
- org.junit.jupiter.api.BeforeEach
- org.springframework.data.jpa.repository.JpaRepository
- StudentApiService
- com.classflow.backendspringboot.user.User
- TeacherNotificationsComponent
- AdminTimetableServiceTest
- TeacherAssignmentService
- AdminRequestDocumentService
- ClassGroup
- TimetableDateRange
- AttendanceStatus
- User.java
- Assignment
- org.junit.jupiter.api.Test
- TeacherCoursesComponent
- AdminTimetableService.java
- org.springframework.web.bind.annotation.PostMapping
- filiere-management.component.ts
- AdminAcademicServiceTest
- TimetableSession
- .updateStudentAccount
- FileStorageService
- org.springframework.stereotype.Service
- org.junit.jupiter.api.extension.ExtendWith
- CurrentStudent
- TeacherTimetableComponent
- com.classflow.backendspringboot.academic.enrollment.EnrollmentRepository
- TeacherAssignmentServiceTest
- .assignCourse
- .setRole
- AdminAnnouncementsComponent
- AdminAcademicController.java
- admin-timetable.component.ts
- .options
- jakarta.servlet.http.HttpServletRequest
- AttendanceComponent
- org.springframework.transaction.annotation.Transactional
- TeacherAssignmentServiceTest
- NotificationType
- instant
- session
- TeacherAttendanceComponent
- application.yml
- jpa
- admin-timetable.service.ts
- TimetableComponent
- EnrollmentRepository
- app.config.ts
- spring
- smtp
- NotificationsComponent
- ClassResponse
- Role
- BackendSpringbootApplication.java
- datasource
- web
- Login
- AssignmentRepository
- MessagesComponent
- ProfileComponent
- instant
- workspace.globals.yaml
- workspace
- TeacherPortalService
- TeacherMessagesComponent
- com.classflow:backend-springboot
- TeacherLayoutComponent
- TeacherAssignmentsComponent
- ApiExceptionHandler.java
- CourseTask
- AssignmentAttachment
- AdminAnnouncementService
- MustChangePasswordFilter.java
- AuthenticationController.java
- .correctionRetainsOriginalTimestampAndAddsModificationTimestamp
- AdminLayoutComponent
- CorsConfig.java
- AdminUserController.java
- request-documents.component.ts
- StudentLayoutComponent
- cookie
- TeacherProfileComponent
- ResetPasswordComponent
- StudentChangePasswordComponent

## God Nodes (most connected - your core abstractions)
1. `User` - 147 edges
2. `Course` - 72 edges
3. `@angular/core` - 72 edges
4. `TimetableSession` - 54 edges
5. `AdminAcademicService` - 52 edges
6. `StudentApiService` - 47 edges
7. `TeacherApiService` - 43 edges
8. `@angular/common` - 42 edges
9. `@angular/router` - 42 edges
10. `NotFoundException` - 41 edges

## Surprising Connections (you probably didn't know these)
- `DemoUser` --references--> `Role`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/config/LocalDemoUserInitializer.java → backend-springboot/src/main/java/com/classflow/backendspringboot/user/Role.java
- `AdminTimetableController` --references--> `AdminTimetableService`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableController.java → backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java
- `AdminTimetableService` --references--> `ScheduleChangeNotificationService`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java → backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/ScheduleChangeNotificationService.java
- `AdminTimetableServiceTest` --references--> `AdminTimetableService`  [EXTRACTED]
  backend-springboot/src/test/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableServiceTest.java → backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java
- `AdminTimetableServiceTest` --references--> `ScheduleChangeNotificationService`  [EXTRACTED]
  backend-springboot/src/test/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableServiceTest.java → backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/ScheduleChangeNotificationService.java

## Import Cycles
- None detected.

## Communities (129 total, 72 thin omitted)

### Community 1 - "@angular/core"
Cohesion: 0.08
Nodes (23): AssignmentsComponent, GradesComponent, CourseDetailComponent, DashboardComponent, FeedComponent, TeachersComponent, AbsenceJustification, AssignmentDetail (+15 more)

### Community 2 - ".detail"
Cohesion: 0.24
Nodes (7): CourseDtos, AssignmentBrief, CourseDetail, CourseSummary, ResourceBrief, TaskBrief, TeacherInfo

### Community 3 - "user-list.component.ts"
Cohesion: 0.07
Nodes (15): AdminUserService, apiErrorMessage(), UserEditDialogComponent, PendingAction, StatusFilter, UserListComponent, AdminUser, AdminUserProfile (+7 more)

### Community 4 - "StudentPortalService"
Cohesion: 0.09
Nodes (12): StudentPortalController, PasswordRequest, ProfileRequest, StudentPortalService, NotificationDto, PasswordUpdate, ProfileDto, ProfileUpdate (+4 more)

### Community 5 - "@angular/core"
Cohesion: 0.09
Nodes (22): AuthResponse, AuthService, homePathForRole(), UserRole, adminGuard(), runGuard(), studentGuard(), runGuard() (+14 more)

### Community 6 - "package.json"
Cohesion: 0.05
Nodes (48): dependencies, @angular/common@^19.2.0, @angular/compiler@^19.2.0, @angular/core@^19.2.0, @angular/forms@^19.2.0, @angular/platform-browser@^19.2.0, @angular/platform-browser-dynamic@^19.2.0, @angular/router@^19.2.0 (+40 more)

### Community 8 - "options"
Cohesion: 0.05
Nodes (46): build, extract-i18n, serve, test, builder, configurations, defaultConfiguration, options (+38 more)

### Community 11 - "org.springframework.security.access.prepost.PreAuthorize"
Cohesion: 0.12
Nodes (3): CreateNameRequest, CurrentTeacher, TeacherAttendanceController

### Community 12 - "StudentExtendedService"
Cohesion: 0.11
Nodes (8): StudentAssignmentController, StudentExtendedController, JustificationRequest, MessageRequest, FeedItemDto, JustificationDto, MessageDto, ResourceItem

### Community 13 - "AdminAcademicService"
Cohesion: 0.15
Nodes (10): AdminAcademicService, AcademicClassOption, AdminCourseItem, AdminCourseRequest, AssignedClassOption, CourseAssignmentOptions, CourseOption, TeacherOption (+2 more)

### Community 14 - "AuthenticationAttemptPersistenceTest.java"
Cohesion: 0.11
Nodes (4): AdminAcademicControllerTest, AdminAnnouncementControllerTest, FileStorageServiceTest, AdminTeacherControllerTest

### Community 15 - "TeacherApiService"
Cohesion: 0.05
Nodes (18): TeacherApiService, TeacherAssignment, TeacherAssignmentDetail, TeacherCourse, TeacherCourseStudent, TeacherCourseTask, TeacherMessage, TeacherNotification (+10 more)

### Community 18 - ".create"
Cohesion: 0.14
Nodes (6): AdminTeacherService, AdminUserRepository, CreateTeacherRequest, AdminTeacherPersistenceTest, AdminTeacherServiceTest, AdminUserPersistenceTest

### Community 22 - "UserRepository"
Cohesion: 0.12
Nodes (6): LocalDemoUserInitializer, DemoUser, ClassFlowUserDetailsService, UserRepository, LocalDemoUserInitializerTest, ClassFlowUserDetailsServiceTest

### Community 25 - "Course"
Cohesion: 0.15
Nodes (4): CourseAssignmentRequest, Course, TimetableSessionRepository, StudentTimetableServiceTest

### Community 26 - "with"
Cohesion: 0.08
Nodes (29): defaults, name, runs-on, steps, run, defaults, name, runs-on (+21 more)

### Community 30 - "com.classflow.backendspringboot.user.User"
Cohesion: 0.05
Nodes (20): ResourceType, EXERCISE, FILE, LINK, OTHER, PDF, PRESENTATION, TEXT (+12 more)

### Community 33 - "TeacherAssignmentService"
Cohesion: 0.18
Nodes (10): TeacherAssignmentController, AssignmentRequest, AttachmentRequest, TeacherAssignmentService, AssignmentDetail, AssignmentItem, AssignmentRequest, AttachmentItem (+2 more)

### Community 34 - "AdminRequestDocumentService"
Cohesion: 0.14
Nodes (6): AdminRequestDocumentController, RequestDocumentRequest, AdminRequestDocumentService, Content, RequestDocumentItem, RequestDocumentRequest

### Community 36 - "TimetableDateRange"
Cohesion: 0.08
Nodes (10): StudentTimetableController, StudentTimetableService, TimetableDateRange, TimetableDtos, RangeResponse, SessionItem, WeekResponse, TeacherTimetableController (+2 more)

### Community 37 - "AttendanceStatus"
Cohesion: 0.19
Nodes (9): AttendanceStatus, ABSENT, LATE, PRESENT, AttendanceDtos, AttendanceItem, AttendanceOverview, CourseAttendanceSummary (+1 more)

### Community 38 - "User.java"
Cohesion: 0.05
Nodes (9): AcademicClass, Filiere, PasswordResetToken, PasswordResetTokenRepository, PasswordResetUserRepository, EmailService, PasswordResetService, TemporaryPasswordGenerator (+1 more)

### Community 40 - "org.junit.jupiter.api.Test"
Cohesion: 0.14
Nodes (4): AdminUserService, UpdateUserRequest, UserResponse, AdminUserServiceTest

### Community 43 - "org.springframework.web.bind.annotation.PostMapping"
Cohesion: 0.27
Nodes (4): AuthController, ForgotPasswordRequest, ResetPasswordRequest, AuthControllerTest

### Community 44 - "filiere-management.component.ts"
Cohesion: 0.07
Nodes (14): AcademicAdminService, CourseAssignmentClass, CourseAssignmentCourse, CourseAssignmentTeacher, AcademicClass, AcademicStudent, Filiere, PendingAction (+6 more)

### Community 45 - "AdminAcademicServiceTest"
Cohesion: 0.20
Nodes (4): CreateClassRequest, CreateStudentRequest, StudentRepository, AdminAcademicServiceTest

### Community 49 - "FileStorageService"
Cohesion: 0.17
Nodes (4): FileController, FileStorageService, FileDownload, StoredFile

### Community 51 - "org.junit.jupiter.api.extension.ExtendWith"
Cohesion: 0.16
Nodes (4): ScheduleChangeNotificationServiceTest, StudentNotificationSchedulerTest, StudentResourceServiceTest, TeacherTimetableServiceTest

### Community 52 - "CurrentStudent"
Cohesion: 0.14
Nodes (6): CurrentStudent, StudentCourseController, StudentCourseTaskController, CompletionRequest, CompletionResponse, StudentResourceController

### Community 55 - "com.classflow.backendspringboot.academic.enrollment.EnrollmentRepository"
Cohesion: 0.17
Nodes (5): StudentSubmissionService, SubmissionRepository, FileAccessPersistenceTest, StudentCourseServiceTest, StudentSubmissionServiceTest

### Community 58 - ".setRole"
Cohesion: 0.22
Nodes (4): AuthenticationConfig, LoginRequest, AuthenticationConfigTest, AuthenticationAttemptPersistenceTest

### Community 60 - "AdminAcademicController.java"
Cohesion: 0.18
Nodes (4): AdminAcademicController, AdminCourseRequest, IndividualEnrollmentRequest, TransferStudentClassRequest

### Community 62 - "admin-timetable.component.ts"
Cohesion: 0.23
Nodes (14): DayGroup, emptyDraft(), MAX_SESSION_INSTANT, MIN_SESSION_INSTANT, SessionDraft, calendarDates(), DatedTimetableSession, parseLocalDate() (+6 more)

### Community 63 - ".options"
Cohesion: 0.21
Nodes (10): AdminTimetableDtos, ClassOption, CourseOption, FiliereOption, OptionsResponse, RangeResponse, SessionItem, SessionRequest (+2 more)

### Community 68 - "org.springframework.transaction.annotation.Transactional"
Cohesion: 0.12
Nodes (9): ConflictException, StudentExtendedService, JustificationRequest, MessageRequest, StudentNotificationScheduler, TeacherMessageController, ReplyRequest, TeacherMessageService (+1 more)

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

### Community 79 - "EnrollmentRepository"
Cohesion: 0.19
Nodes (7): EnrollmentRepository, StudentAttendanceService, StudentCourseService, StudentCourseTaskCompletionRepository, StudentCourseTaskService, ResourceRepository, StudentResourceService

### Community 80 - "app.config.ts"
Cohesion: 0.27
Nodes (5): AppComponent, appConfig, routes, csrfInterceptor(), readCookie()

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
Cohesion: 0.13
Nodes (8): AdminUserProfileResponse, TeacherCreatedResponse, AuthResponse, Role, ADMIN, STUDENT, TEACHER, BackendSpringbootApplicationTests

### Community 88 - "datasource"
Cohesion: 0.40
Nodes (5): driver-class-name, password, url, username, datasource

### Community 89 - "web"
Cohesion: 0.40
Nodes (5): web, include, management, endpoints, exposure

### Community 91 - "AssignmentRepository"
Cohesion: 0.11
Nodes (5): AssignmentAttachmentRepository, AssignmentRepository, StudentAssignmentService, SubmissionDtos, SubmissionDto

### Community 100 - "instant"
Cohesion: 0.19
Nodes (12): AssignmentStatus, GRADED, IN_REVIEW, LATE, SUBMITTED, TODO, AssignmentDtos, AssignmentDetail (+4 more)

### Community 103 - "TeacherPortalService"
Cohesion: 0.11
Nodes (9): TeacherPortalController, PasswordRequest, ProfileRequest, TeacherPortalService, NotificationDto, PasswordUpdate, ProfileDto, ProfileUpdate (+1 more)

### Community 110 - "CourseTask"
Cohesion: 0.10
Nodes (7): NotFoundException, CourseTask, CourseTaskRepository, TeacherCourseTaskController, TaskRequest, TeacherCourseTaskService, TaskItem

### Community 113 - "AdminAnnouncementService"
Cohesion: 0.16
Nodes (4): AdminAnnouncementController, AnnouncementRequest, AdminAnnouncementService, AnnouncementSummary

### Community 118 - ".correctionRetainsOriginalTimestampAndAddsModificationTimestamp"
Cohesion: 0.12
Nodes (8): AttendanceRecord, TeacherAttendanceDtos, AttendanceEntry, RosterEntry, SaveAttendanceRequest, SessionRoster, TeacherAttendanceService, TeacherAttendanceServiceTest

### Community 126 - "AdminUserController.java"
Cohesion: 0.16
Nodes (6): AdminTimetableController, StudentAttendanceController, AdminTeacherController, AdminUserController, TemporaryPasswordResponse, UpdateStatusRequest

### Community 127 - "request-documents.component.ts"
Cohesion: 0.09
Nodes (6): AdminRequestDocumentService, RequestDocumentRequest, AdminRequestDocumentsComponent, RequestDocumentsComponent, RequestDocument, validateUploadFile()

### Community 131 - "cookie"
Cohesion: 0.50
Nodes (4): http-only, same-site, secure, cookie

## Knowledge Gaps
- **27 isolated node(s):** `GRADED`, `IN_REVIEW`, `LATE`, `SUBMITTED`, `TODO` (+22 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 571 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **72 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `User` connect `User` to `.detail`, `StudentPortalService`, `org.springframework.security.access.prepost.PreAuthorize`, `StudentExtendedService`, `StudentCourseTaskCompletion`, `.create`, `UserRepository`, `.list`, `Submission`, `Course`, `org.springframework.data.jpa.repository.JpaRepository`, `com.classflow.backendspringboot.user.User`, `TeacherAssignmentService`, `AttendanceStatus`, `User.java`, `org.junit.jupiter.api.Test`, `TeacherAssignmentService.java`, `TimetableSession`, `org.springframework.stereotype.Service`, `org.junit.jupiter.api.extension.ExtendWith`, `TeacherAssignmentServiceTest`, `.setRole`, `org.springframework.transaction.annotation.Transactional`, `TeacherAssignmentServiceTest`, `instant`, `EnrollmentRepository`, `.disabledOrDeletedAccountCannotAccessFilesByReusedEmail`, `Role`, `TeacherPortalService`, `CourseTask`, `AdminAnnouncementService`, `.correctionRetainsOriginalTimestampAndAddsModificationTimestamp`, `AuthenticationControllerTest.java`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **What connects `GRADED`, `IN_REVIEW`, `LATE` to the rest of the system?**
  _27 weakly-connected nodes found - possible missing edges._
- **Should `@angular/core` be split into smaller, more focused modules?**
  _Cohesion score 0.08081632653061224 - nodes in this community are weakly interconnected._
- **Why does `Course` connect `Course` to `.detail`, `AdminAcademicService`, `User`, `com.classflow.backendspringboot.user.User`, `AdminTimetableServiceTest`, `TeacherAssignmentService`, `ClassGroup`, `AttendanceStatus`, `User.java`, `Assignment`, `AdminAcademicServiceTest`, `TeacherAssignmentService.java`, `TimetableSession`, `TeacherAssignmentServiceTest`, `.assignCourse`, `AdminAcademicController.java`, `instant`, `EnrollmentRepository`, `CourseTask`, `AssignmentAttachment`, `.correctionRetainsOriginalTimestampAndAddsModificationTimestamp`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `user-list.component.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06721215663354763 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `@angular/core`, `user-list.component.ts`, `package.json`, `filiere-management.component.ts`, `admin-timetable.service.ts`, `TeacherApiService`, `app.config.ts`, `StudentApiService`, `admin-timetable.component.ts`, `request-documents.component.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `StudentPortalService` be split into smaller, more focused modules?**
  _Cohesion score 0.08880666049953746 - nodes in this community are weakly interconnected._