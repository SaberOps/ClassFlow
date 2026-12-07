import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { apiErrorMessage } from '../users/admin-user.service';
import { AcademicClass, AcademicStudent, Filiere } from './academic.model';

export interface CourseAssignmentCourse {
  id: number;
  teacherId: number;
  title: string;
  code: string;
  assignedClasses: { id: number; name: string; filiereName: string }[];
}

export interface CourseAssignmentTeacher {
  id: number;
  firstName: string;
  lastName: string;
  courses: CourseAssignmentCourse[];
}

export interface CourseAssignmentClass {
  id: number;
  name: string;
  filiereName: string;
}

export interface AdminCatalogCourse {
  id: number;
  code: string;
  title: string;
  description: string | null;
  teacherId: number;
  teacherFirstName: string;
  teacherLastName: string;
  active: boolean;
}

@Injectable({ providedIn: 'root' })
export class AcademicAdminService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/admin/filieres';

  list(): Observable<Filiere[]> {
    return this.http.get<Filiere[]>(this.baseUrl);
  }

  courseAssignmentOptions(): Observable<{
    teachers: CourseAssignmentTeacher[];
    classes: CourseAssignmentClass[];
  }> {
    return this.http.get<{ teachers: CourseAssignmentTeacher[]; classes: CourseAssignmentClass[] }>(
      `${this.baseUrl}/course-assignment-options`,
    );
  }

  catalogCourses(): Observable<AdminCatalogCourse[]> {
    return this.http.get<AdminCatalogCourse[]>(`${this.baseUrl}/courses`);
  }

  createCatalogCourse(teacherId: number, title: string, description: string): Observable<AdminCatalogCourse> {
    return this.http.post<AdminCatalogCourse>(`${this.baseUrl}/courses`, { teacherId, title, description });
  }

  updateCatalogCourse(id: number, teacherId: number, title: string, description: string): Observable<AdminCatalogCourse> {
    return this.http.put<AdminCatalogCourse>(`${this.baseUrl}/courses/${id}`, { teacherId, title, description });
  }

  deactivateCatalogCourse(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/courses/${id}`);
  }

  assignCourse(teacherId: number, courseId: number, classId: number): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/course-assignments`, { teacherId, courseId, classId });
  }

  unassignCourse(courseId: number, classId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/course-assignments`, {
      params: { courseId, classId },
    });
  }

  enrollStudent(courseId: number, studentId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/individual-enrollments`, { courseId, studentId });
  }

  createFiliere(name: string): Observable<Filiere> {
    return this.http.post<Filiere>(this.baseUrl, { name });
  }

  deleteFiliere(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  createClass(
    filiereId: number,
    name: string,
    firstStudent: { firstName: string; lastName: string; email: string; nationalId: string },
  ): Observable<AcademicClass> {
    return this.http.post<AcademicClass>(`${this.baseUrl}/${filiereId}/classes`, { name, firstStudent });
  }

  deleteClass(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/classes/${id}`);
  }

  createStudent(
    classId: number,
    firstName: string,
    lastName: string,
    email: string,
    nationalId: string,
  ): Observable<AcademicStudent> {
    return this.http.post<AcademicStudent>(`${this.baseUrl}/classes/${classId}/students`, {
      firstName,
      lastName,
      email,
      nationalId,
    });
  }

  updateStudentAccount(id: number, email: string, nationalId: string): Observable<AcademicStudent> {
    return this.http.put<AcademicStudent>(`${this.baseUrl}/students/${id}/account`, {
      email,
      nationalId,
    });
  }

  transferStudent(id: number, classId: number): Observable<AcademicStudent> {
    return this.http.put<AcademicStudent>(`${this.baseUrl}/students/${id}/class`, { classId });
  }

  deleteStudent(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/students/${id}`);
  }
}

export { apiErrorMessage };
