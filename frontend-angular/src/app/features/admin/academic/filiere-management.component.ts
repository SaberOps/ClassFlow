import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';

import { ConfirmDialogComponent } from '../../../shared/confirm-dialog/confirm-dialog.component';
import { AcademicAdminService, apiErrorMessage, TeacherClassAssignmentOptions } from './academic-admin.service';
import { AcademicClass, Filiere, StudentCreatedResponse } from './academic.model';
import { CourseAssignmentClass, CourseAssignmentCourse, CourseAssignmentTeacher } from './academic-admin.service';

type DeleteAction =
  | { kind: 'filiere'; id: number; name: string; classCount: number; studentCount: number }
  | { kind: 'class'; id: number; name: string; studentCount: number }
  | { kind: 'student'; id: number; name: string };

@Component({
  selector: 'app-filiere-management',
  imports: [FormsModule, ConfirmDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './filiere-management.component.html',
  styleUrl: './filiere-management.component.scss',
})
export class FiliereManagementComponent implements OnInit {
  private readonly api = inject(AcademicAdminService);

  protected readonly filieres = signal<Filiere[]>([]);
  protected readonly search = signal('');
  protected readonly visibleFilieres = computed(() => {
    const query = this.search().trim().toLocaleLowerCase();
    if (!query) return this.filieres();
    return this.filieres().filter(filiere =>
      filiere.name.toLocaleLowerCase().includes(query)
      || filiere.classes.some(academicClass =>
        academicClass.name.toLocaleLowerCase().includes(query)
        || academicClass.students.some(student =>
          `${student.firstName} ${student.lastName} ${student.email ?? ''}`.toLocaleLowerCase().includes(query),
        ),
      ),
    );
  });
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly message = signal<{ type: 'success' | 'error'; text: string } | null>(null);
  protected readonly temporaryCredential = signal<StudentCreatedResponse | null>(null);
  protected readonly pending = signal<DeleteAction | null>(null);
  protected readonly assignmentTeachers = signal<CourseAssignmentTeacher[]>([]);
  protected readonly assignmentClasses = signal<CourseAssignmentClass[]>([]);
  protected readonly teacherClassOptions = signal<TeacherClassAssignmentOptions | null>(null);
  protected readonly assignmentFormOpen = signal(false);
  protected readonly teacherClassFormOpen = signal(false);
  protected readonly filiereFormOpen = signal(false);
  protected readonly transferStudentId = signal<number | null>(null);
  protected readonly pendingTransfer = signal<{
    studentId: number;
    studentName: string;
    sourceClassName: string;
    targetClassId: number;
    targetClassName: string;
  } | null>(null);
  protected assignmentTeacherId: number | null = null;
  protected assignmentCourseId: number | null = null;
  protected assignmentClassId: number | null = null;
  protected teacherClassTeacherId: number | null = null;
  protected teacherClassId: number | null = null;
  protected transferTargetClassId: number | null = null;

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
    this.api.teacherClassAssignmentOptions().subscribe({
      next: (options) => this.teacherClassOptions.set(options),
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
  }

  protected coursesForTeacher(teacherId: number | null): CourseAssignmentTeacher['courses'] {
    return this.assignmentTeachers().find((teacher) => teacher.id === Number(teacherId))?.courses ?? [];
  }

  protected toggleAssignmentForm(): void {
    if (this.assignmentFormOpen()) {
      this.assignmentTeacherId = null;
      this.assignmentCourseId = null;
      this.assignmentClassId = null;
      this.assignmentFormOpen.set(false);
      return;
    }
    this.assignmentFormOpen.set(true);
  }

  protected toggleFiliereForm(): void {
    this.filiereFormOpen.update(isOpen => !isOpen);
  }

  protected toggleTeacherClassForm(): void {
    if (this.teacherClassFormOpen()) {
      this.teacherClassTeacherId = null;
      this.teacherClassId = null;
      this.teacherClassFormOpen.set(false);
      return;
    }
    this.teacherClassFormOpen.set(true);
  }

  protected assignTeacherToClass(): void {
    if (!this.teacherClassTeacherId || !this.teacherClassId || this.saving()) return;
    this.runMutation(
      this.api.assignTeacherToClass(this.teacherClassTeacherId, this.teacherClassId),
      'Enseignant affecté à la classe.',
      () => this.toggleTeacherClassForm(),
    );
  }

  protected unassignTeacherFromClass(teacherId: number, classId: number): void {
    if (this.saving()) return;
    this.runMutation(
      this.api.unassignTeacherFromClass(teacherId, classId),
      'Affectation enseignant-classe retirée.',
    );
  }

  protected teacherName(teacherId: number): string {
    const teacher = this.teacherClassOptions()?.teachers.find(item => item.id === teacherId);
    return teacher ? `${teacher.firstName} ${teacher.lastName}` : 'Enseignant';
  }

  protected teacherClassName(classId: number): string {
    const academicClass = this.teacherClassOptions()?.classes.find(item => item.id === classId);
    return academicClass ? `${academicClass.filiereName} / ${academicClass.name}` : 'Classe';
  }

  protected transferTargetClasses(sourceClassId: number): CourseAssignmentClass[] {
    return (this.teacherClassOptions()?.classes ?? this.assignmentClasses())
      .filter(academicClass => academicClass.id !== sourceClassId);
  }

  protected cancelTransferSelection(): void {
    this.transferStudentId.set(null);
    this.transferTargetClassId = null;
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
        this.assignmentFormOpen.set(false);
      },
    );
  }

  protected createFiliere(input: HTMLInputElement): void {
    const name = input.value.trim();
    if (!name || this.saving()) return;
    this.runMutation(this.api.createFiliere(name), 'Filiere created.', () => {
      input.value = '';
      this.filiereFormOpen.set(false);
    });
  }

  protected createClass(
    filiereId: number,
    nameInput: HTMLInputElement,
    firstNameInput: HTMLInputElement,
    lastNameInput: HTMLInputElement,
    emailInput: HTMLInputElement,
    nationalIdInput: HTMLInputElement,
  ): void {
    const name = nameInput.value.trim();
    const firstName = firstNameInput.value.trim();
    const lastName = lastNameInput.value.trim();
    const email = emailInput.value.trim();
    const nationalId = nationalIdInput.value.trim();
    if (!name || !firstName || !lastName || !email || !nationalId || this.saving()) return;
    this.runMutation(
      this.api.createClass(filiereId, name, { firstName, lastName, email, nationalId }),
      'Class created with its first student. Share the temporary password securely.',
      (response) => {
        nameInput.value = '';
        firstNameInput.value = '';
        lastNameInput.value = '';
        emailInput.value = '';
        nationalIdInput.value = '';
        this.temporaryCredential.set(response.initialStudent);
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
      'Student account created. Share the temporary password securely.',
      (response) => {
        firstNameInput.value = '';
        lastNameInput.value = '';
        emailInput.value = '';
        nationalIdInput.value = '';
        this.temporaryCredential.set(response);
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
      'Student login details saved. Share the new temporary password securely.',
      (response) => {
        emailInput.value = '';
        nationalIdInput.value = '';
        this.temporaryCredential.set(response);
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

  protected beginTransfer(studentId: number): void {
    this.transferTargetClassId = null;
    this.transferStudentId.set(studentId);
  }

  protected askStudentTransfer(
    studentId: number,
    studentName: string,
    sourceClassName: string,
    targetClassId: number | null,
  ): void {
    if (!targetClassId || this.saving()) return;
    const targetClass = this.teacherClassOptions()?.classes.find(item => item.id === targetClassId)
      ?? this.assignmentClasses().find(item => item.id === targetClassId);
    if (!targetClass) return;
    this.pendingTransfer.set({
      studentId,
      studentName,
      sourceClassName,
      targetClassId,
      targetClassName: `${targetClass.filiereName} / ${targetClass.name}`,
    });
  }

  protected confirmStudentTransfer(): void {
    const transfer = this.pendingTransfer();
    if (!transfer || this.saving()) return;
    this.runMutation(
      this.api.transferStudent(transfer.studentId, transfer.targetClassId),
      `${transfer.studentName} transféré(e) vers ${transfer.targetClassName}.`,
      () => {
        this.transferStudentId.set(null);
        this.transferTargetClassId = null;
      },
    );
  }

  protected cancelStudentTransfer(): void {
    if (this.saving()) return;
    this.pendingTransfer.set(null);
  }

  protected studentTransferMessage(): string {
    const transfer = this.pendingTransfer();
    return transfer
      ? `Confirmer le transfert de ${transfer.studentName} depuis ${transfer.sourceClassName} vers ${transfer.targetClassName} ?`
      : '';
  }

  protected confirmDelete(): void {
    const action = this.pending();
    if (!action || this.saving()) return;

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
    return action ? `Delete ${action.kind}?` : '';
  }

  protected deleteMessage(): string {
    const action = this.pending();
    if (!action) return '';
    if (action.kind === 'filiere') {
      return `Delete "${action.name}" and its ${action.classCount} class(es) and ${action.studentCount} student(s)? This cannot be undone.`;
    }
    if (action.kind === 'class') {
      return `Delete "${action.name}" and its ${action.studentCount} student(s)? This cannot be undone.`;
    }
    return `Delete student "${action.name}"? This cannot be undone.`;
  }

  protected dismissMessage(): void {
    this.message.set(null);
  }

  protected dismissTemporaryCredential(): void {
    this.temporaryCredential.set(null);
  }

  private deleteLabel(action: DeleteAction): string {
    if (action.kind === 'filiere') return 'Filiere';
    if (action.kind === 'class') return 'Class';
    return 'Student';
  }

  private runMutation<T>(
    request: Observable<T>,
    successText: string,
    onSuccess?: (result: T) => void,
  ): void {
    this.saving.set(true);
    this.temporaryCredential.set(null);
    request.subscribe({
      next: (result) => {
        this.saving.set(false);
        this.pending.set(null);
        this.pendingTransfer.set(null);
        onSuccess?.(result);
        this.message.set({ type: 'success', text: successText });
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
