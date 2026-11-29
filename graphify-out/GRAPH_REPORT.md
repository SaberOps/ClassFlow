# Graph Report - ClassFlow  (2026-11-29)

## Corpus Check
- 244 files · ~58,616 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 25 file(s) not represented in the graph (top: .css 7, .scss 6, (none) 5)

## Summary
- 2151 nodes · 6441 edges · 116 communities (51 shown, 65 thin omitted)
- Extraction: 84% EXTRACTED · 16% INFERRED · 0% AMBIGUOUS · INFERRED: 1016 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `12aa44b7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- .createClass
- StudentApiService
- AuthenticationConfig.java
- user-list.component.ts
- User.java
- @angular/router
- package.json
- AdminTeacherControllerTest.java
- options
- filiere-management.component.ts
- @angular/common
- org.springframework.security.access.prepost.PreAuthorize
- FiliereManagementComponent
- AdminAcademicServiceTest.java
- TimetableSession
- org.springframework.jdbc.core.JdbcTemplate
- org.junit.jupiter.api.Test
- AdminUserRepository
- .findByEmailIgnoreCaseAndDeletedAtIsNull
- AdminTimetableComponent
- Course
- CourseRepository
- User
- Submission
- .require
- with
- ConflictException
- Assignment
- AdminUserServiceTest
- org.springframework.security.access.prepost.PreAuthorize
- .updateStudentAccount
- AdminAnnouncementController
- UserListComponent
- ClassGroup
- CourseTask
- org.springframework.security.core.Authentication
- AdminUserServiceTest.java
- AdminAcademicService
- EnrollmentRepository
- TeacherCoursesComponent
- TeacherCourseController
- CurrentStudent
- org.springframework.data.jpa.repository.Query
- AssignmentStatus
- AdminTimetableServiceTest
- .detail
- admin-timetable.component.ts
- .list
- AssignmentAttachment
- org.springframework.transaction.annotation.Transactional
- app.config.ts
- AttendanceStatus
- Resource
- AuthenticationControllerTest.java
- .create
- AdminAnnouncementsComponent
- Role
- ResourceType
- UserRepository
- TeacherTimetableController
- StudentLayoutComponent
- .detail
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
- request-documents.component.ts
- TeacherTimetableComponent
- PasswordResetService.java
- .submit
- spring
- smtp
- NotificationsComponent
- TimetableComponent
- TeacherNotificationsComponent
- student-feed.component.ts
- BackendSpringbootApplication.java
- datasource
- web
- mail
- AttendanceRecord
- MessagesComponent
- ProfileComponent
- student-change-password.component.ts
- StudentCourseTaskCompletion
- ForgotPasswordComponent
- ResetPasswordComponent
- AssignmentDetailComponent
- jakarta.servlet.http.HttpServletRequest
- MethodSecurityConfig
- workspace.globals.yaml
- workspace
- CoursesComponent
- .changePassword
- com.classflow:backend-springboot
- TeacherLayoutComponent
- GradesComponent
- ApiExceptionHandler.java
- AuthenticationController.java
- .apply
- .save
- .setStatus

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
- `AdminTimetableController` --references--> `AdminTimetableService`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableController.java → backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java
- `AdminTimetableService` --references--> `CourseRepository`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java → backend-springboot/src/main/java/com/classflow/backendspringboot/student/course/CourseRepository.java
- `AdminTimetableService` --references--> `TimetableSessionRepository`  [EXTRACTED]
  backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java → backend-springboot/src/main/java/com/classflow/backendspringboot/student/timetable/TimetableSessionRepository.java
- `AdminTimetableServiceTest` --references--> `AdminTimetableService`  [EXTRACTED]
  backend-springboot/src/test/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableServiceTest.java → backend-springboot/src/main/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableService.java
- `AdminTimetableServiceTest` --references--> `AcademicClassRepository`  [EXTRACTED]
  backend-springboot/src/test/java/com/classflow/backendspringboot/admin/timetable/AdminTimetableServiceTest.java → backend-springboot/src/main/java/com/classflow/backendspringboot/academic/AcademicClassRepository.java

## Import Cycles
- None detected.

## Communities (116 total, 65 thin omitted)

### Community 0 - ".createClass"
Cohesion: 0.38
Nodes (3): ClassResponse, CreateNameRequest, FiliereResponse

### Community 1 - "StudentApiService"
Cohesion: 0.05
Nodes (24): StudentApiService, AssignmentsComponent, CourseDetailComponent, DashboardComponent, FeedComponent, TeachersComponent, AbsenceJustification, AssignmentDetail (+16 more)

### Community 3 - "user-list.component.ts"
Cohesion: 0.10
Nodes (13): AdminUserService, apiErrorMessage(), UserEditDialogComponent, PendingAction, StatusFilter, AdminUserProfile, PageResponse, Role (+5 more)

### Community 4 - "User.java"
Cohesion: 0.11
Nodes (5): PasswordResetToken, PasswordResetTokenRepository, PasswordResetUserRepository, EmailService, PasswordResetService

### Community 5 - "@angular/router"
Cohesion: 0.09
Nodes (17): AuthResponse, AuthService, homePathForRole(), UserRole, adminGuard(), teacherGuard(), ADMIN_USERS_ROUTES, ApiMessage (+9 more)

### Community 6 - "package.json"
Cohesion: 0.05
Nodes (48): dependencies, @angular/common@^19.2.0, @angular/compiler@^19.2.0, @angular/core@^19.2.0, @angular/forms@^19.2.0, @angular/platform-browser@^19.2.0, @angular/platform-browser-dynamic@^19.2.0, @angular/router@^19.2.0 (+40 more)

### Community 7 - "AdminTeacherControllerTest.java"
Cohesion: 0.18
Nodes (3): AdminAcademicControllerTest, AdminAnnouncementControllerTest, AdminTeacherControllerTest

### Community 8 - "options"
Cohesion: 0.05
Nodes (46): build, extract-i18n, serve, test, builder, configurations, defaultConfiguration, options (+38 more)

### Community 9 - "filiere-management.component.ts"
Cohesion: 0.08
Nodes (14): AcademicAdminService, CourseAssignmentClass, CourseAssignmentCourse, CourseAssignmentTeacher, AcademicClass, AcademicStudent, Filiere, DeleteAction (+6 more)

### Community 10 - "@angular/common"
Cohesion: 0.05
Nodes (19): TeacherApiService, TeacherAssignment, TeacherAssignmentDetail, TeacherCourse, TeacherCourseStudent, TeacherNotification, TeacherProfile, TeacherResourceType (+11 more)

### Community 14 - "AdminAcademicServiceTest.java"
Cohesion: 0.14
Nodes (5): PasswordResetServiceTest, StudentPortalServiceTest, StudentResourceServiceTest, StudentTimetableServiceTest, TeacherAttendanceServiceTest

### Community 16 - "org.springframework.jdbc.core.JdbcTemplate"
Cohesion: 0.13
Nodes (5): StudentNotificationScheduler, TeacherMessageController, ReplyRequest, TeacherMessageService, MessageDto

### Community 18 - "AdminUserRepository"
Cohesion: 0.11
Nodes (8): AcademicClassRepository, Filiere, FiliereRepository, AdminTimetableService, AdminTeacherService, AdminUserRepository, BackendSpringbootApplicationTests, AdminTeacherPersistenceTest

### Community 21 - "Course"
Cohesion: 0.11
Nodes (4): Course, CreateCourseRequest, CourseItem, CourseRequest

### Community 22 - "CourseRepository"
Cohesion: 0.15
Nodes (14): FileController, FileStorageService, FileDownload, AssignmentAttachmentRepository, AssignmentRepository, StudentAssignmentService, CourseRepository, StudentSubmissionService (+6 more)

### Community 25 - ".require"
Cohesion: 0.07
Nodes (17): TeacherAssignmentController, AssignmentRequest, AttachmentRequest, GradeRequest, AssignmentDetail, AssignmentItem, AssignmentRequest, StudentWork (+9 more)

### Community 26 - "with"
Cohesion: 0.08
Nodes (29): defaults, name, runs-on, steps, run, defaults, name, runs-on (+21 more)

### Community 29 - "AdminUserServiceTest"
Cohesion: 0.14
Nodes (3): AdminUserService, UpdateUserRequest, AdminUserServiceTest

### Community 30 - "org.springframework.security.access.prepost.PreAuthorize"
Cohesion: 0.12
Nodes (11): AdminAcademicController, CreateStudentRequest, StudentResponse, UpdateStudentLoginRequest, AdminTimetableController, AuthController, ForgotPasswordRequest, ResetPasswordRequest (+3 more)

### Community 32 - "AdminAnnouncementController"
Cohesion: 0.17
Nodes (4): AdminAnnouncementController, AnnouncementRequest, AdminAnnouncementService, AnnouncementSummary

### Community 36 - "CourseTask"
Cohesion: 0.11
Nodes (5): CourseTask, TeacherCourseTaskController, TaskRequest, TeacherCourseTaskService, TaskItem

### Community 37 - "org.springframework.security.core.Authentication"
Cohesion: 0.10
Nodes (7): StudentAssignmentController, StudentExtendedController, JustificationRequest, MessageRequest, FeedItemDto, JustificationDto, ResourceItem

### Community 38 - "AdminUserServiceTest.java"
Cohesion: 0.11
Nodes (5): LocalDemoUserInitializer, AdminUserProfileResponse, TemporaryPasswordResponse, UserResponse, LocalDemoUserInitializerTest

### Community 39 - "AdminAcademicService"
Cohesion: 0.25
Nodes (7): AdminAcademicService, AcademicClassOption, AssignedClassOption, CourseAssignmentOptions, CourseAssignmentRequest, CourseOption, TeacherOption

### Community 40 - "EnrollmentRepository"
Cohesion: 0.17
Nodes (8): EnrollmentRepository, AttendanceRecordRepository, StudentAttendanceService, StudentCourseService, CourseTaskRepository, StudentCourseTaskCompletionRepository, StudentCourseTaskService, TeacherAttendanceService

### Community 42 - "TeacherCourseController"
Cohesion: 0.19
Nodes (6): TeacherCourseController, ContentRequest, TeacherCourseService, ResourceItem, ResourceRequest, StudentItem

### Community 43 - "CurrentStudent"
Cohesion: 0.14
Nodes (6): CurrentStudent, StudentCourseController, StudentCourseTaskController, CompletionRequest, CompletionResponse, StudentResourceController

### Community 45 - "AssignmentStatus"
Cohesion: 0.18
Nodes (12): AssignmentStatus, GRADED, IN_REVIEW, LATE, SUBMITTED, TODO, AssignmentDtos, AssignmentDetail (+4 more)

### Community 48 - ".detail"
Cohesion: 0.18
Nodes (7): CourseDtos, AssignmentBrief, CourseDetail, CourseSummary, ResourceBrief, TaskBrief, TeacherInfo

### Community 49 - "admin-timetable.component.ts"
Cohesion: 0.14
Nodes (10): DayGroup, SessionDraft, AdminTimetableOptions, AdminTimetableService, AdminTimetableSession, TimetableClassOption, TimetableCourseOption, TimetableFiliereOption (+2 more)

### Community 52 - "org.springframework.transaction.annotation.Transactional"
Cohesion: 0.10
Nodes (7): NotFoundException, StudentExtendedService, JustificationRequest, MessageDto, MessageRequest, ResourceRepository, StudentResourceService

### Community 53 - "app.config.ts"
Cohesion: 0.27
Nodes (5): AppComponent, appConfig, routes, csrfInterceptor(), readCookie()

### Community 54 - "AttendanceStatus"
Cohesion: 0.19
Nodes (8): AttendanceStatus, ABSENT, LATE, PRESENT, AttendanceDtos, AttendanceItem, AttendanceOverview, CourseAttendanceSummary

### Community 60 - "Role"
Cohesion: 0.18
Nodes (6): DemoUser, TeacherCreatedResponse, Role, ADMIN, STUDENT, TEACHER

### Community 61 - "ResourceType"
Cohesion: 0.17
Nodes (9): ResourceType, EXERCISE, FILE, LINK, OTHER, PDF, PRESENTATION, TEXT (+1 more)

### Community 62 - "UserRepository"
Cohesion: 0.19
Nodes (4): ClassFlowUserDetailsService, UserRepository, AuthenticationConfigTest, ClassFlowUserDetailsServiceTest

### Community 63 - "TeacherTimetableController"
Cohesion: 0.09
Nodes (7): StudentTimetableController, StudentTimetableService, TimetableDtos, SessionItem, WeekResponse, TeacherTimetableController, TeacherTimetableService

### Community 67 - ".options"
Cohesion: 0.32
Nodes (7): AdminTimetableDtos, ClassOption, CourseOption, FiliereOption, OptionsResponse, TeacherOption, WeekResponse

### Community 68 - "AcademicClass"
Cohesion: 0.18
Nodes (3): AcademicClass, CourseAssignmentRequest, CourseAssignmentResponse

### Community 71 - "NotificationType"
Cohesion: 0.20
Nodes (9): NotificationType, COURSE_CONTENT, DEADLINE_REMINDER, GRADE_PUBLISHED, NEW_ANNOUNCEMENT, NEW_ASSIGNMENT, NEW_MESSAGE, SCHEDULE_CHANGE (+1 more)

### Community 72 - "org.springframework.security.core.Authentication"
Cohesion: 0.14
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
Cohesion: 0.50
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

### Community 113 - ".save"
Cohesion: 0.36
Nodes (5): TeacherAttendanceDtos, AttendanceEntry, RosterEntry, SaveAttendanceRequest, SessionRoster

## Knowledge Gaps
- **27 isolated node(s):** `com.classflow:backend-springboot`, `ABSENT`, `LATE`, `PRESENT`, `GRADED` (+22 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 520 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **65 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `User` connect `User` to `User.java`, `list`, `AdminAcademicServiceTest.java`, `TimetableSession`, `org.springframework.jdbc.core.JdbcTemplate`, `org.junit.jupiter.api.Test`, `AdminUserRepository`, `.findByEmailIgnoreCaseAndDeletedAtIsNull`, `Course`, `CourseRepository`, `Submission`, `.require`, `ConflictException`, `Assignment`, `AdminUserServiceTest`, `org.springframework.security.access.prepost.PreAuthorize`, `.updateStudentAccount`, `AdminAnnouncementController`, `User.java`, `CourseTask`, `org.springframework.security.core.Authentication`, `AdminUserServiceTest.java`, `AdminAcademicService`, `EnrollmentRepository`, `TeacherCourseController`, `AdminTimetableServiceTest`, `.detail`, `.list`, `org.springframework.transaction.annotation.Transactional`, `AttendanceStatus`, `Resource`, `AuthenticationControllerTest.java`, `instant`, `.create`, `Role`, `UserRepository`, `TeacherTimetableController`, `.detail`, `AcademicClass`, `org.springframework.security.core.Authentication`, `PasswordResetService.java`, `AttendanceRecord`, `StudentCourseTaskCompletion`, `.changePassword`, `TeacherCourseService.java`, `AuthenticationController.java`, `.apply`?**
  _High betweenness centrality (0.155) - this node is a cross-community bridge._
- **What connects `com.classflow:backend-springboot`, `ABSENT`, `LATE` to the rest of the system?**
  _27 weakly-connected nodes found - possible missing edges._
- **Should `StudentApiService` be split into smaller, more focused modules?**
  _Cohesion score 0.05146242132543503 - nodes in this community are weakly interconnected._
- **Why does `Course` connect `Course` to `list`, `AdminAcademicServiceTest.java`, `TimetableSession`, `org.junit.jupiter.api.Test`, `AdminUserRepository`, `CourseRepository`, `User`, `Assignment`, `ClassGroup`, `CourseTask`, `AdminAcademicService`, `EnrollmentRepository`, `TeacherCourseController`, `AdminTimetableServiceTest`, `.detail`, `org.springframework.transaction.annotation.Transactional`, `Resource`, `instant`, `.detail`, `AcademicClass`, `TeacherCourseService.java`, `.apply`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `AuthenticationConfig.java` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._
- **Why does `TimetableSession` connect `TimetableSession` to `AcademicClass`, `EnrollmentRepository`, `org.springframework.data.jpa.repository.Query`, `AdminAcademicServiceTest.java`, `AdminTimetableServiceTest`, `.apply`, `AdminUserRepository`, `Course`, `User`, `instant`, `AttendanceRecord`, `AdminUserServiceTest`, `TeacherTimetableController`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `user-list.component.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1021021021021021 - nodes in this community are weakly interconnected._