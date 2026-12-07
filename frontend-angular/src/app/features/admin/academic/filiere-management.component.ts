import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { ConfirmDialogComponent } from '../../../shared/confirm-dialog/confirm-dialog.component';
import { AcademicAdminService, apiErrorMessage } from './academic-admin.service';
import { AcademicClass, AcademicStudent, Filiere } from './academic.model';
import { AdminCatalogCourse, CourseAssignmentClass, CourseAssignmentCourse, CourseAssignmentTeacher } from './academic-admin.service';

type PendingAction =
  | { kind: 'filiere'; id: number; name: string; classCount: number; studentCount: number }
  | { kind: 'class'; id: number; name: string; studentCount: number }
  | { kind: 'student'; id: number; name: string }
  | { kind: 'course'; id: number; name: string }
  | { kind: 'transfer'; id: number; name: string; sourceClassName: string; targetClassId: number; targetClassName: string };

@Component({
  selector: 'app-filiere-management',
  imports: [FormsModule, RouterLink, ConfirmDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './filiere-management.component.html',
  styleUrl: './filiere-management.component.scss',
})
export class FiliereManagementComponent implements OnInit {
  private readonly api = inject(AcademicAdminService);

  protected readonly filieres = signal<Filiere[]>([]);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly message = signal<{ type: 'success' | 'error'; text: string } | null>(null);
  protected readonly pending = signal<PendingAction | null>(null);
  protected readonly assignmentTeachers = signal<CourseAssignmentTeacher[]>([]);
  protected readonly assignmentClasses = signal<CourseAssignmentClass[]>([]);
  protected readonly catalogCourses = signal<AdminCatalogCourse[]>([]);
  protected readonly editingCourseId = signal<number | null>(null);
  protected catalogTeacherId: number | null = null;
  protected catalogTitle = '';
  protected catalogDescription = '';
  protected assignmentTeacherId: number | null = null;
  protected assignmentCourseId: number | null = null;
  protected assignmentClassId: number | null = null;
  protected individualStudentId: number | null = null;

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.api.courseAssignmentOptions().subscribe({
      next: (options) => {
        this.assignmentTeachers.set(options.teachers);
        this.assignmentClasses.set(options.classes);
      },
      error: (error: unknown) => this.showError(error),
    });
    this.api.list().subscribe({
      next: (filieres) => {
        this.filieres.set(filieres);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.showError(error);
      },
    });
    this.api.catalogCourses().subscribe({
      next: (courses) => this.catalogCourses.set(courses),
      error: (error: unknown) => this.showError(error),
    });
  }

  protected saveCatalogCourse(): void {
    const title = this.catalogTitle.trim();
    if (!title || !this.catalogTeacherId || this.saving()) return;
    const id = this.editingCourseId();
    const request = id
      ? this.api.updateCatalogCourse(id, this.catalogTeacherId, title, this.catalogDescription.trim())
      : this.api.createCatalogCourse(this.catalogTeacherId, title, this.catalogDescription.trim());
    this.runMutation(request, id ? 'Course details updated.' : 'Course added to the catalog.', () => {
      this.resetCatalogForm();
    });
  }

  protected editCatalogCourse(course: AdminCatalogCourse): void {
    this.editingCourseId.set(course.id);
    this.catalogTeacherId = course.teacherId;
    this.catalogTitle = course.title;
    this.catalogDescription = course.description ?? '';
  }

  protected cancelCatalogEdit(): void {
    if (!this.saving()) this.resetCatalogForm();
  }

  protected askDeactivateCourse(course: AdminCatalogCourse): void {
    this.pending.set({ kind: 'course', id: course.id, name: course.title });
  }

  private resetCatalogForm(): void {
    this.editingCourseId.set(null);
    this.catalogTeacherId = null;
    this.catalogTitle = '';
    this.catalogDescription = '';
  }

  protected coursesForTeacher(teacherId: number | null): CourseAssignmentTeacher['courses'] {
    return this.assignmentTeachers().find((teacher) => teacher.id === Number(teacherId))?.courses ?? [];
  }

  protected allStudents(): { student: AcademicStudent; className: string; filiereName: string }[] {
    return this.filieres().flatMap((filiere) => filiere.classes.flatMap((academicClass) =>
      academicClass.students.map((student) => ({ student, className: academicClass.name, filiereName: filiere.name })),
    ));
  }

  protected enrollIndividualStudent(): void {
    if (!this.assignmentCourseId || !this.individualStudentId || this.saving()) return;
    this.runMutation(
      this.api.enrollStudent(this.assignmentCourseId, this.individualStudentId),
      'Student enrolled in the selected course.',
      () => { this.individualStudentId = null; },
    );
  }

  protected assignedClassLabel(course: CourseAssignmentCourse): string {
    return course.assignedClasses.length
      ? ` · attribué à ${course.assignedClasses.map(item => `${item.filiereName} / ${item.name}`).join(', ')}`
      : '';
  }

  protected unassignCourse(courseId: number, classId: number): void {
    if (this.saving()) return;
    this.runMutation(
      this.api.unassignCourse(courseId, classId),
      'Cours retiré de la classe. Les inscriptions déjà enregistrées sont conservées.',
    );
  }

  protected selectAssignmentTeacher(teacherId: number | null): void {
    this.assignmentTeacherId = teacherId;
    this.assignmentCourseId = null;
  }

  protected assignCourse(): void {
    if (!this.assignmentTeacherId || !this.assignmentCourseId || !this.assignmentClassId || this.saving()) return;
    this.runMutation(
      this.api.assignCourse(this.assignmentTeacherId, this.assignmentCourseId, this.assignmentClassId),
      'Course assigned to the selected class. Its current and future students will be enrolled.',
      () => {
        this.assignmentTeacherId = null;
        this.assignmentCourseId = null;
        this.assignmentClassId = null;
      },
    );
  }

  protected createFiliere(input: HTMLInputElement): void {
    const name = input.value.trim();
    if (!name || this.saving()) return;
    this.runMutation(this.api.createFiliere(name), 'Filiere created.', () => (input.value = ''));
  }

  protected createClass(
    filiereId: number,
    input: HTMLInputElement,
    firstNameInput: HTMLInputElement,
    lastNameInput: HTMLInputElement,
    emailInput: HTMLInputElement,
    nationalIdInput: HTMLInputElement,
  ): void {
    const name = input.value.trim();
    const firstName = firstNameInput.value.trim();
    const lastName = lastNameInput.value.trim();
    const email = emailInput.value.trim();
    const nationalId = nationalIdInput.value.trim();
    if (!name || !firstName || !lastName || !email || !nationalId || this.saving()) return;
    this.runMutation(
      this.api.createClass(filiereId, name, { firstName, lastName, email, nationalId }),
      (response) => this.withTemporaryPassword(response, 'Class created with its first student.'),
      () => {
        input.value = '';
        firstNameInput.value = '';
        lastNameInput.value = '';
        emailInput.value = '';
        nationalIdInput.value = '';
      },
    );
  }

  protected createStudent(
    classId: number,
    firstNameInput: HTMLInputElement,
    lastNameInput: HTMLInputElement,
    emailInput: HTMLInputElement,
    nationalIdInput: HTMLInputElement,
  ): void {
    const firstName = firstNameInput.value.trim();
    const lastName = lastNameInput.value.trim();
    const email = emailInput.value.trim();
    const nationalId = nationalIdInput.value.trim();
    if (!firstName || !lastName || !email || !nationalId || this.saving()) return;
    this.runMutation(
      this.api.createStudent(classId, firstName, lastName, email, nationalId),
      (response) => this.withTemporaryPassword(response, 'Student account created. Share the temporary password with the student.'),
      () => {
        firstNameInput.value = '';
        lastNameInput.value = '';
        emailInput.value = '';
        nationalIdInput.value = '';
      },
    );
  }

  protected saveStudentLogin(
    studentId: number,
    emailInput: HTMLInputElement,
    nationalIdInput: HTMLInputElement,
  ): void {
    const email = emailInput.value.trim();
    const nationalId = nationalIdInput.value.trim();
    if (!email || !nationalId || this.saving()) return;

    this.runMutation(
      this.api.updateStudentAccount(studentId, email, nationalId),
      (response) => this.withTemporaryPassword(response, 'Student login details saved. Share the new temporary password with the student.'),
      () => {
        emailInput.value = '';
        nationalIdInput.value = '';
      },
    );
  }

  protected maskNationalId(nationalId: string | null): string {
    if (!nationalId) return '—';
    const visibleLength = Math.ceil(nationalId.length / 2);
    return nationalId.slice(0, visibleLength) + '*'.repeat(nationalId.length - visibleLength);
  }

  protected askDeleteFiliere(filiere: Filiere): void {
    this.pending.set({
      kind: 'filiere',
      id: filiere.id,
      name: filiere.name,
      classCount: filiere.classes.length,
      studentCount: filiere.classes.reduce((sum, item) => sum + item.students.length, 0),
    });
  }

  protected askDeleteClass(academicClass: AcademicClass): void {
    this.pending.set({
      kind: 'class',
      id: academicClass.id,
      name: academicClass.name,
      studentCount: academicClass.students.length,
    });
  }

  protected askDeleteStudent(id: number, name: string): void {
    this.pending.set({ kind: 'student', id, name });
  }

  protected askTransferStudent(id: number, name: string, sourceClassName: string, targetClassId: string): void {
    const targetId = Number(targetClassId);
    const targetClass = this.assignmentClasses().find((item) => item.id === targetId);
    if (!targetClass || this.saving()) return;
    this.pending.set({
      kind: 'transfer', id, name, sourceClassName,
      targetClassId: targetClass.id, targetClassName: targetClass.name,
    });
  }

  protected confirmDelete(): void {
    const action = this.pending();
    if (!action || this.saving()) return;

    if (action.kind === 'transfer') {
      this.runMutation(
        this.api.transferStudent(action.id, action.targetClassId),
        `${action.name} was moved to ${action.targetClassName}.`,
      );
      return;
    }

    if (action.kind === 'course') {
      this.runMutation(this.api.deactivateCatalogCourse(action.id), `Course "${action.name}" deactivated.`);
      return;
    }

    const request =
      action.kind === 'filiere'
        ? this.api.deleteFiliere(action.id)
        : action.kind === 'class'
          ? this.api.deleteClass(action.id)
          : this.api.deleteStudent(action.id);

    this.runMutation(request, `${this.deleteLabel(action)} deleted.`);
  }

  protected cancelDelete(): void {
    if (!this.saving()) this.pending.set(null);
  }

  protected deleteTitle(): string {
    const action = this.pending();
    if (action?.kind === 'transfer') return 'Confirm class transfer';
    if (action?.kind === 'course') return 'Deactivate course?';
    return action ? `Delete ${action.kind}?` : '';
  }

  protected deleteMessage(): string {
    const action = this.pending();
    if (!action) return '';
    if (action.kind === 'transfer') {
      return `Move ${action.name} from ${action.sourceClassName} to ${action.targetClassName}? Individual course enrollments will be kept; class-based course access will follow the new class.`;
    }
    if (action.kind === 'filiere') {
      return `Delete "${action.name}" and its ${action.classCount} class(es) and ${action.studentCount} student(s)? This cannot be undone.`;
    }
    if (action.kind === 'class') {
      return `Delete "${action.name}" and its ${action.studentCount} student(s)? This cannot be undone.`;
    }
    if (action.kind === 'course') {
      return `Deactivate "${action.name}"? Existing enrollment and course history will be retained.`;
    }
    return `Delete student "${action.name}"? This cannot be undone.`;
  }

  protected dismissMessage(): void {
    this.message.set(null);
  }

  private deleteLabel(action: Exclude<PendingAction, { kind: 'transfer' }>): string {
    if (action.kind === 'filiere') return 'Filiere';
    if (action.kind === 'course') return 'Course';
    if (action.kind === 'class') return 'Class';
    return 'Student';
  }

  private withTemporaryPassword(response: unknown, fallback: string): string {
    if (!response || typeof response !== 'object') return fallback;
    const data = response as { temporaryPassword?: unknown; students?: unknown };
    const directPassword = typeof data.temporaryPassword === 'string' ? data.temporaryPassword : null;
    const firstStudent = Array.isArray(data.students) ? data.students[0] as { temporaryPassword?: unknown } | undefined : undefined;
    const nestedPassword = typeof firstStudent?.temporaryPassword === 'string' ? firstStudent.temporaryPassword : null;
    const password = directPassword ?? nestedPassword;
    return password ? `${fallback} Temporary password (copy it now): ${password}` : fallback;
  }

  private runMutation(
    request: Observable<unknown>,
    successText: string | ((response: unknown) => string),
    onSuccess?: () => void,
  ): void {
    this.saving.set(true);
    request.subscribe({
      next: (response: unknown) => {
        this.saving.set(false);
        this.pending.set(null);
        onSuccess?.();
        this.message.set({
          type: 'success',
          text: typeof successText === 'function' ? successText(response) : successText,
        });
        this.load();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.pending.set(null);
        this.showError(error);
      },
    });
  }

  private showError(error: unknown): void {
    this.message.set({ type: 'error', text: apiErrorMessage(error) });
  }
}
