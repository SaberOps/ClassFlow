import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface CourseCatalogItem {
  id: number;
  code: string;
  title: string;
  description: string | null;
  objectives: string | null;
  teacherId: number;
  teacherFirstName: string;
  teacherLastName: string;
  active: boolean;
  assignedClasses: { id: number; name: string; filiereName: string }[];
  enrolledStudents: { userId: number; firstName: string; lastName: string; email: string }[];
}

export interface CourseCatalogRequest {
  title: string;
  description: string;
  objectives: string;
  teacherId: number;
  active: boolean;
}

export interface IndividualEnrollmentResult {
  created: boolean;
  courseId: number;
  studentId: number;
  firstName: string;
  lastName: string;
  email: string;
}

@Injectable({ providedIn: 'root' })
export class CourseCatalogService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/admin/courses';

  list(): Observable<CourseCatalogItem[]> {
    return this.http.get<CourseCatalogItem[]>(this.baseUrl);
  }

  create(request: CourseCatalogRequest): Observable<CourseCatalogItem> {
    return this.http.post<CourseCatalogItem>(this.baseUrl, request);
  }

  update(courseId: number, request: CourseCatalogRequest): Observable<CourseCatalogItem> {
    return this.http.put<CourseCatalogItem>(`${this.baseUrl}/${courseId}`, request);
  }

  setActive(courseId: number, active: boolean): Observable<CourseCatalogItem> {
    return this.http.patch<CourseCatalogItem>(`${this.baseUrl}/${courseId}/status`, { active });
  }

  enroll(courseId: number, studentId: number): Observable<IndividualEnrollmentResult> {
    return this.http.post<IndividualEnrollmentResult>(`${this.baseUrl}/${courseId}/enrollments`, { studentId });
  }
}
