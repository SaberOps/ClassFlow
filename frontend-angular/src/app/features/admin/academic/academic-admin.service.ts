import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { apiErrorMessage } from '../users/admin-user.service';
import {
  AcademicClass,
  AcademicStudent,
  ClassCreatedResponse,
  Filiere,
  StudentCreatedResponse,
} from './academic.model';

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

  assignCourse(teacherId: number, courseId: number, classId: number): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/course-assignments`, { teacherId, courseId, classId });
  }

  unassignCourse(courseId: number, classId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/course-assignments`, {
      params: { courseId, classId },
    });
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
    initialStudent: { firstName: string; lastName: string; email: string; nationalId: string },
  ): Observable<ClassCreatedResponse> {
    return this.http.post<ClassCreatedResponse>(`${this.baseUrl}/${filiereId}/classes`, { name, initialStudent });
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
  ): Observable<StudentCreatedResponse> {
    return this.http.post<StudentCreatedResponse>(`${this.baseUrl}/classes/${classId}/students`, {
      firstName,
      lastName,
      email,
      nationalId,
    });
  }

  updateStudentAccount(id: number, email: string, nationalId: string): Observable<StudentCreatedResponse> {
    return this.http.put<StudentCreatedResponse>(`${this.baseUrl}/students/${id}/account`, {
      email,
      nationalId,
    });
  }

  deleteStudent(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/students/${id}`);
  }
}

export { apiErrorMessage };
