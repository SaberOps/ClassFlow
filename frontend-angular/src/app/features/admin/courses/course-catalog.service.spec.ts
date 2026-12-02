import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { CourseCatalogService } from './course-catalog.service';

describe('CourseCatalogService', () => {
  let service: CourseCatalogService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CourseCatalogService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('creates a course with its assigned teacher and active status', () => {
    const body = {
      title: 'Biology',
      description: '',
      objectives: '',
      teacherId: 8,
      active: true,
    };

    service.create(body).subscribe();

    const request = http.expectOne('/api/admin/courses');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(body);
    request.flush({ id: 30, ...body, code: 'CF-123', assignedClasses: [], enrolledStudents: [] });
  });

  it('submits individual enrollment using the student record id', () => {
    service.enroll(30, 7).subscribe();

    const request = http.expectOne('/api/admin/courses/30/enrollments');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ studentId: 7 });
    request.flush({ created: true, courseId: 30, studentId: 7 });
  });
});
