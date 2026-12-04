# Graph Report - ClassFlow  (2026-12-04)

## Corpus Check
- 246 files · ~60,680 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 26 file(s) not represented in the graph (top: .css 8, .scss 6, (none) 5)

## Summary
- 2205 nodes · 6603 edges · 107 communities (53 shown, 54 thin omitted)
- Extraction: 84% EXTRACTED · 16% INFERRED · 0% AMBIGUOUS · INFERRED: 1058 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `563023e8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ForgotPasswordComponent
- app.routes.ts
- AuthenticationConfig.java
- user-list.component.ts
- User.java
- @angular/router
- package.json
- AdminAnnouncementController
- options
- FiliereManagementComponent
- @angular/common
- org.springframework.security.access.prepost.PreAuthorize
- UserListComponent
- ResourceType
- AuthenticationController.java
- org.springframework.jdbc.core.JdbcTemplate
- org.junit.jupiter.api.Test
- TeacherAssignmentController
- .findByEmailIgnoreCaseAndDeletedAtIsNull
- AdminTimetableComponent
- Course
- RequestDocumentsComponent
- User
- Submission
- .require
- with
- FileStorageService
- Assignment
- AdminUserServiceTest
- org.springframework.security.access.prepost.PreAuthorize
- .updateStudentAccount
- ResetPasswordComponent
- CourseDetailComponent
- ClassGroup
- CourseTask
- StudentExtendedService
- AdminUserServiceTest.java
- Role
- TeacherLayoutComponent
- TeacherCoursesComponent
- TeacherCourseController
- CurrentStudent
- filiere-management.component.ts
- AssignmentStatus
- ResourceDtos.java
- TimetableSession
- .detail
- admin-timetable.component.ts
- .list
- AssignmentAttachment
- org.springframework.transaction.annotation.Transactional
- app.config.ts
- .overview
- Resource
- User.java
- AssignmentsComponent
- .create
- AdminAnnouncementsComponent
- UserRepository
- DashboardComponent
- FeedComponent
- .week
- StudentLayoutComponent
- TeachersComponent
- AttendanceComponent
- AcademicClass
- TeacherAssignmentsComponent
- NotificationType
- org.springframework.security.core.Authentication
- session
- TeacherAttendanceComponent
- application.yml
- jpa
- .createClass
- .submit
- spring
- smtp
- NotificationsComponent
- TimetableComponent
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
- AssignmentDetailComponent
- workspace.globals.yaml
- workspace
- CoursesComponent
- com.classflow:backend-springboot
- GradesComponent
- ApiExceptionHandler.java
- AdminAcademicService
- .grade
- UserEditDialogComponent
- StudentChangePasswordComponent

## God Nodes (most connected - your core abstractions)
1. `User` - 228 edges
2. `Course` - 73 edges
3. `NotFoundException` - 69 edges
4. `TimetableSession` - 62 edges
5. `@angular/core` - 62 edges
6. `EnrollmentRepository` - 52 edges
7. `UserRepository` - 50 edges
8. `Role` - 47 edges
9. `StudentApiService` - 44 edges
10. `Assignment` - 40 edges

## Surprising Connections (you probably didn't know these)
- `DemoUser` --references--> `Role`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/config/LocalDemoUserInitializer.java → backend-springboot/src/main/java/com/classflow/backendspringboot/user/Role.java
- `AdminTimetableController` --references--> `AdminTimetableService`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableController.java → backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java
- `Assignment` --references--> `Course`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/student/assignment/Assignment.java → backend-springboot/src/main/java/com/classflow/backendspringboot/student/course/Course.java
- `Course` --references--> `AcademicClass`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/student/course/Course.java → backend-springboot/src/main/java/com/classflow/backendspringboot/academic/AcademicClass.java
- `Course` --references--> `ClassGroup`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/student/course/Course.java → backend-springboot/src/main/java/com/classflow/backendspringboot/academic/classgroup/ClassGroup.java

## Import Cycles
- None detected.

## Communities (107 total, 54 thin omitted)

### Community 1 - "app.routes.ts"
Cohesion: 0.12
Nodes (23): Announcement, ApiMessage, PasswordResetService, AbsenceJustification, AssignmentDetail, AssignmentListItem, AssignmentStatus, AttendanceOverview (+15 more)

### Community 2 - "AuthenticationConfig.java"
Cohesion: 0.06
Nodes (4): SpaCsrfTokenRequestHandler, AuthenticationController, MustChangePasswordFilter, AuthenticationControllerTest

### Community 3 - "user-list.component.ts"
Cohesion: 0.15
Nodes (12): AdminUserService, apiErrorMessage(), PendingAction, StatusFilter, AdminUserProfile, PageResponse, Role, ROLE_LABELS (+4 more)

### Community 4 - "User.java"
Cohesion: 0.08
Nodes (7): PasswordResetToken, PasswordResetTokenRepository, PasswordResetUserRepository, EmailService, PasswordResetService, TemporaryPasswordGenerator, PasswordResetServiceTest

### Community 5 - "@angular/router"
Cohesion: 0.11
Nodes (14): AuthResponse, AuthService, homePathForRole(), UserRole, adminGuard(), teacherGuard(), ADMIN_USERS_ROUTES, Login (+6 more)

### Community 6 - "package.json"
Cohesion: 0.05
Nodes (48): dependencies, @angular/common@^19.2.0, @angular/compiler@^19.2.0, @angular/core@^19.2.0, @angular/forms@^19.2.0, @angular/platform-browser@^19.2.0, @angular/platform-browser-dynamic@^19.2.0, @angular/router@^19.2.0 (+40 more)

### Community 7 - "AdminAnnouncementController"
Cohesion: 0.07
Nodes (9): AdminAnnouncementController, AnnouncementRequest, AdminAnnouncementService, AnnouncementSummary, CorsConfig, MethodSecurityConfig, AdminAcademicControllerTest, AdminAnnouncementControllerTest (+1 more)

### Community 8 - "options"
Cohesion: 0.05
Nodes (46): build, extract-i18n, serve, test, builder, configurations, defaultConfiguration, options (+38 more)

### Community 10 - "@angular/common"
Cohesion: 0.05
Nodes (15): TeacherApiService, TeacherCourse, TeacherCourseStudent, TeacherNotification, TeacherProfile, TeacherResource, TeacherResourceType, TeacherRoster (+7 more)

### Community 14 - "ResourceType"
Cohesion: 0.20
Nodes (8): ResourceType, EXERCISE, FILE, LINK, OTHER, PDF, PRESENTATION, TEXT

### Community 16 - "org.springframework.jdbc.core.JdbcTemplate"
Cohesion: 0.25
Nodes (4): TeacherMessageController, ReplyRequest, TeacherMessageService, MessageDto

### Community 18 - "TeacherAssignmentController"
Cohesion: 0.14
Nodes (11): TeacherAssignmentController, AssignmentRequest, AttachmentRequest, TeacherAssignmentService, AssignmentDetail, AssignmentItem, AssignmentRequest, AttachmentItem (+3 more)

### Community 20 - "AdminTimetableComponent"
Cohesion: 0.11
Nodes (3): AdminTimetableComponent, parseLocalDate(), startOfTimetableWeek()

### Community 25 - ".require"
Cohesion: 0.10
Nodes (8): TeacherPortalController, PasswordRequest, ProfileRequest, NotificationDto, PasswordUpdate, ProfileDto, ProfileUpdate, UnreadCount

### Community 26 - "with"
Cohesion: 0.08
Nodes (29): defaults, name, runs-on, steps, run, defaults, name, runs-on (+21 more)

### Community 27 - "FileStorageService"
Cohesion: 0.17
Nodes (4): FileController, FileStorageService, FileDownload, StoredFile

### Community 29 - "AdminUserServiceTest"
Cohesion: 0.11
Nodes (5): AdminUserService, UpdateUserRequest, BackendSpringbootApplicationTests, FileStorageServiceTest, AdminUserServiceTest

### Community 30 - "org.springframework.security.access.prepost.PreAuthorize"
Cohesion: 0.11
Nodes (11): AdminAcademicController, CourseAssignmentRequest, CourseAssignmentResponse, AdminTimetableController, AuthController, ForgotPasswordRequest, ResetPasswordRequest, AdminTeacherController (+3 more)

### Community 31 - ".updateStudentAccount"
Cohesion: 0.20
Nodes (4): StudentResponse, UpdateStudentLoginRequest, Student, StudentRepository

### Community 36 - "CourseTask"
Cohesion: 0.06
Nodes (12): CourseTask, CourseTaskRepository, StudentCourseTaskCompletion, StudentCourseTaskCompletionRepository, StudentCourseTaskController, CompletionRequest, CompletionResponse, StudentCourseTaskService (+4 more)

### Community 37 - "StudentExtendedService"
Cohesion: 0.17
Nodes (9): StudentExtendedController, JustificationRequest, MessageRequest, StudentExtendedService, FeedItemDto, JustificationDto, JustificationRequest, MessageDto (+1 more)

### Community 38 - "AdminUserServiceTest.java"
Cohesion: 0.10
Nodes (6): AuthenticationConfigTest, StudentPortalServiceTest, StudentResourceServiceTest, StudentTimetableServiceTest, TeacherAssignmentServiceTest, TeacherCourseServiceTest

### Community 39 - "Role"
Cohesion: 0.14
Nodes (6): AdminUserProfileResponse, TemporaryPasswordResponse, Role, ADMIN, STUDENT, TEACHER

### Community 42 - "TeacherCourseController"
Cohesion: 0.14
Nodes (9): TeacherCourseController, ContentRequest, CreateCourseRequest, TeacherCourseService, CourseItem, CourseRequest, ResourceItem, ResourceRequest (+1 more)

### Community 43 - "CurrentStudent"
Cohesion: 0.21
Nodes (4): CurrentStudent, StudentAttendanceController, StudentCourseController, StudentResourceController

### Community 44 - "filiere-management.component.ts"
Cohesion: 0.11
Nodes (9): AcademicAdminService, CourseAssignmentClass, CourseAssignmentCourse, CourseAssignmentTeacher, AcademicClass, AcademicStudent, Filiere, DeleteAction (+1 more)

### Community 45 - "AssignmentStatus"
Cohesion: 0.11
Nodes (15): AssignmentStatus, GRADED, IN_REVIEW, LATE, SUBMITTED, TODO, AssignmentDtos, AssignmentDetail (+7 more)

### Community 47 - "TimetableSession"
Cohesion: 0.06
Nodes (14): AdminTimetableDtos, ClassOption, CourseOption, FiliereOption, OptionsResponse, SessionItem, SessionRequest, TeacherOption (+6 more)

### Community 48 - ".detail"
Cohesion: 0.24
Nodes (7): CourseDtos, AssignmentBrief, CourseDetail, CourseSummary, ResourceBrief, TaskBrief, TeacherInfo

### Community 49 - "admin-timetable.component.ts"
Cohesion: 0.08
Nodes (20): DayGroup, emptyDraft(), SessionDraft, AdminTimetableOptions, AdminTimetableService, AdminTimetableSession, TimetableClassOption, TimetableCourseOption (+12 more)

### Community 53 - "app.config.ts"
Cohesion: 0.27
Nodes (5): AppComponent, appConfig, routes, csrfInterceptor(), readCookie()

### Community 54 - ".overview"
Cohesion: 0.60
Nodes (4): AttendanceDtos, AttendanceItem, AttendanceOverview, CourseAttendanceSummary

### Community 58 - ".create"
Cohesion: 0.18
Nodes (4): AdminTeacherService, AdminUserRepository, CreateTeacherRequest, AdminTeacherServiceTest

### Community 60 - "UserRepository"
Cohesion: 0.09
Nodes (10): LocalDemoUserInitializer, DemoUser, StudentNotificationScheduler, StudentPortalService, PasswordUpdate, TeacherPortalService, ClassFlowUserDetailsService, UserRepository (+2 more)

### Community 63 - ".week"
Cohesion: 0.11
Nodes (7): StudentTimetableController, StudentTimetableService, TimetableDtos, SessionItem, WeekResponse, TeacherTimetableController, TeacherTimetableService

### Community 68 - "AcademicClass"
Cohesion: 0.21
Nodes (3): AcademicClass, Filiere, FiliereRepository

### Community 69 - "TeacherAssignmentsComponent"
Cohesion: 0.19
Nodes (5): TeacherAssignment, TeacherAssignmentDetail, TeacherWork, TeacherAssignmentsComponent, validateUploadFile()

### Community 71 - "NotificationType"
Cohesion: 0.20
Nodes (9): NotificationType, COURSE_CONTENT, DEADLINE_REMINDER, GRADE_PUBLISHED, NEW_ANNOUNCEMENT, NEW_ASSIGNMENT, NEW_MESSAGE, SCHEDULE_CHANGE (+1 more)

### Community 72 - "org.springframework.security.core.Authentication"
Cohesion: 0.09
Nodes (10): StudentPortalController, PasswordRequest, ProfileRequest, NotificationDto, ProfileDto, ProfileUpdate, RequestDocumentDto, TeacherDto (+2 more)

### Community 73 - "session"
Cohesion: 0.20
Nodes (10): http-only, same-site, secure, max-file-size, max-request-size, multipart, session, cookie (+2 more)

### Community 75 - "application.yml"
Cohesion: 0.25
Nodes (7): app, frontend-url, mail, from, server, port, servlet

### Community 76 - "jpa"
Cohesion: 0.25
Nodes (8): ddl-auto, jdbc, time_zone, hibernate, open-in-view, properties, hibernate, jpa

### Community 77 - ".createClass"
Cohesion: 0.19
Nodes (3): ClassResponse, CreateNameRequest, FiliereResponse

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
Cohesion: 0.10
Nodes (13): AttendanceStatus, ABSENT, LATE, PRESENT, AttendanceRecord, AttendanceRecordRepository, TeacherAttendanceDtos, AttendanceEntry (+5 more)

### Community 95 - "EnrollmentRepository"
Cohesion: 0.22
Nodes (8): EnrollmentRepository, AssignmentRepository, StudentAttendanceService, CourseRepository, StudentCourseService, ResourceRepository, StudentResourceService, StudentSubmissionService

### Community 96 - "teacher-create.component.ts"
Cohesion: 0.23
Nodes (5): AdminTeacherService, teacherApiErrorMessage(), TeacherCreateComponent, CreateTeacherRequest, TeacherCreatedResponse

### Community 110 - "AdminAcademicService"
Cohesion: 0.19
Nodes (9): AcademicClassRepository, AdminAcademicService, AcademicClassOption, AssignedClassOption, CourseAssignmentOptions, CourseAssignmentRequest, CourseOption, TeacherOption (+1 more)

## Knowledge Gaps
- **27 isolated node(s):** `com.classflow:backend-springboot`, `EXERCISE`, `FILE`, `LINK`, `OTHER` (+22 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 518 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **54 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `User` connect `User` to `User.java`, `AdminAnnouncementController`, `org.springframework.security.access.prepost.PreAuthorize`, `list`, `AuthenticationController.java`, `org.springframework.jdbc.core.JdbcTemplate`, `org.junit.jupiter.api.Test`, `TeacherAssignmentController`, `.findByEmailIgnoreCaseAndDeletedAtIsNull`, `Course`, `Submission`, `.require`, `Assignment`, `AdminUserServiceTest`, `.updateStudentAccount`, `User.java`, `CourseTask`, `StudentExtendedService`, `AdminUserServiceTest.java`, `Role`, `TeacherCourseController`, `AssignmentStatus`, `TimetableSession`, `.detail`, `.list`, `org.springframework.transaction.annotation.Transactional`, `.overview`, `User.java`, `.create`, `UserRepository`, `.week`, `AcademicClass`, `org.springframework.security.core.Authentication`, `.correctionRetainsOriginalTimestampAndAddsModificationTimestamp`, `EnrollmentRepository`, `.grade`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **What connects `com.classflow:backend-springboot`, `EXERCISE`, `FILE` to the rest of the system?**
  _27 weakly-connected nodes found - possible missing edges._
- **Should `app.routes.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11819727891156463 - nodes in this community are weakly interconnected._
- **Why does `Course` connect `Course` to `ClassGroup`, `AcademicClass`, `CourseTask`, `AdminUserServiceTest.java`, `TeacherCourseController`, `list`, `AdminAcademicService`, `TimetableSession`, `.detail`, `org.junit.jupiter.api.Test`, `TeacherAssignmentController`, `org.springframework.transaction.annotation.Transactional`, `Resource`, `User`, `.correctionRetainsOriginalTimestampAndAddsModificationTimestamp`, `Assignment`, `EnrollmentRepository`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `AuthenticationConfig.java` be split into smaller, more focused modules?**
  _Cohesion score 0.06471631205673758 - nodes in this community are weakly interconnected._
- **Why does `TimetableSession` connect `TimetableSession` to `AdminUserServiceTest.java`, `org.springframework.transaction.annotation.Transactional`, `User`, `.correctionRetainsOriginalTimestampAndAddsModificationTimestamp`, `UserRepository`, `.week`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `user-list.component.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14814814814814814 - nodes in this community are weakly interconnected._