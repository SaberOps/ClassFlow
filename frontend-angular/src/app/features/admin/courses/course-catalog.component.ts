import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { AcademicAdminService, apiErrorMessage } from '../academic/academic-admin.service';
import { AcademicStudent, Filiere } from '../academic/academic.model';
import { CourseAssignmentTeacher } from '../academic/academic-admin.service';
import { CourseCatalogItem, CourseCatalogService } from './course-catalog.service';

interface StudentOption extends AcademicStudent {
  classLabel: string;
}

@Component({
  selector: 'app-course-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './course-catalog.component.html',
  styleUrl: './course-catalog.component.scss',
})
export class CourseCatalogComponent implements OnInit {
  private readonly catalog = inject(CourseCatalogService);
  private readonly academic = inject(AcademicAdminService);

  readonly courses = signal<CourseCatalogItem[]>([]);
  readonly search = signal('');
  readonly visibleCourses = computed(() => {
    const query = this.search().trim().toLocaleLowerCase();
    if (!query) return this.courses();
    return this.courses().filter(course =>
      [
        course.title,
        course.code,
        course.teacherFirstName,
        course.teacherLastName,
        ...course.assignedClasses.flatMap(item => [item.name, item.filiereName]),
      ].some(value => value.toLocaleLowerCase().includes(query)),
    );
  });
  readonly teachers = signal<CourseAssignmentTeacher[]>([]);
  readonly students = signal<StudentOption[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly notice = signal('');
  readonly editingId = signal<number | null>(null);
  readonly courseFormOpen = signal(false);
  readonly enrollmentFormOpen = signal(false);

  title = '';
  description = '';
  objectives = '';
  teacherId: number | null = null;
  active = true;
  enrollmentCourseId: number | null = null;
  enrollmentStudentId: number | null = null;

  ngOnInit(): void {
    this.load();
  }

  toggleCourseForm(): void {
    if (this.courseFormOpen()) {
      this.resetForm();
      this.courseFormOpen.set(false);
      return;
    }
    this.courseFormOpen.set(true);
  }

  toggleEnrollmentForm(): void {
    this.enrollmentFormOpen.update(isOpen => !isOpen);
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    forkJoin({
      courses: this.catalog.list(),
      assignments: this.academic.courseAssignmentOptions(),
      filieres: this.academic.list(),
    }).subscribe({
      next: ({ courses, assignments, filieres }) => {
        this.courses.set(courses);
        this.teachers.set(assignments.teachers);
        this.students.set(this.studentOptions(filieres));
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  save(): void {
    if (!this.title.trim() || this.teacherId == null || this.saving()) return;

    this.saving.set(true);
    this.error.set('');
    const request = {
      title: this.title.trim(),
      description: this.description.trim(),
      objectives: this.objectives.trim(),
      teacherId: this.teacherId,
      active: this.active,
    };
    const id = this.editingId();
    const operation = id == null ? this.catalog.create(request) : this.catalog.update(id, request);
    operation.subscribe({
      next: () => {
        this.notice.set(id == null ? 'Cours créé dans le catalogue.' : 'Cours mis à jour.');
        this.resetForm();
        this.courseFormOpen.set(false);
        this.saving.set(false);
        this.load();
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.saving.set(false);
      },
    });
  }

  edit(course: CourseCatalogItem): void {
    this.courseFormOpen.set(true);
    this.editingId.set(course.id);
    this.title = course.title;
    this.description = course.description ?? '';
    this.objectives = course.objectives ?? '';
    this.teacherId = course.teacherId;
    this.active = course.active;
    this.notice.set('');
  }

  cancelEdit(): void {
    this.resetForm();
    this.courseFormOpen.set(false);
  }

  toggleActive(course: CourseCatalogItem): void {
    const nextActive = !course.active;
    const action = nextActive ? 'réactiver' : 'archiver';
    if (!window.confirm(`Voulez-vous ${action} le cours « ${course.title} » ?`)) return;

    this.saving.set(true);
    this.error.set('');
    this.catalog.setActive(course.id, nextActive).subscribe({
      next: () => {
        this.notice.set(nextActive ? 'Cours réactivé.' : 'Cours archivé. Les inscriptions et le contenu sont conservés.');
        this.saving.set(false);
        this.load();
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.saving.set(false);
      },
    });
  }

  enroll(): void {
    if (this.enrollmentCourseId == null || this.enrollmentStudentId == null || this.saving()) return;

    this.saving.set(true);
    this.error.set('');
    this.catalog.enroll(this.enrollmentCourseId, this.enrollmentStudentId).subscribe({
      next: result => {
        this.notice.set(result.created
          ? `${result.firstName} ${result.lastName} inscrit au cours.`
          : `${result.firstName} ${result.lastName} est déjà inscrit à ce cours.`);
        this.enrollmentCourseId = null;
        this.enrollmentStudentId = null;
        this.enrollmentFormOpen.set(false);
        this.saving.set(false);
        this.load();
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.saving.set(false);
      },
    });
  }

  classNames(course: CourseCatalogItem): string {
    return course.assignedClasses.length
      ? course.assignedClasses.map(item => `${item.filiereName} · ${item.name}`).join(', ')
      : 'Aucune classe attribuée';
  }

  private studentOptions(filieres: Filiere[]): StudentOption[] {
    return filieres.flatMap(filiere => filiere.classes.flatMap(academicClass =>
      academicClass.students
        .filter(student => student.email != null)
        .map(student => ({
          ...student,
          classLabel: `${filiere.name} · ${academicClass.name}`,
        })),
    ));
  }

  private resetForm(): void {
    this.editingId.set(null);
    this.title = '';
    this.description = '';
    this.objectives = '';
    this.teacherId = null;
    this.active = true;
  }
}
