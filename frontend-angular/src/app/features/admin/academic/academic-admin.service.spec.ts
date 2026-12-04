import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AcademicAdminService } from './academic-admin.service';

describe('AcademicAdminService', () => {
  let service: AcademicAdminService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AcademicAdminService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('creates an independent teacher-to-class assignment', () => {
    service.assignTeacherToClass(3, 8).subscribe();

    const request = http.expectOne('/api/admin/teacher-class-assignments');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ teacherId: 3, classId: 8 });
    request.flush(null);
  });

  it('requires explicit confirmation when transferring a student', () => {
    service.transferStudent(12, 8).subscribe();

    const request = http.expectOne('/api/admin/filieres/students/12/class');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ targetClassId: 8, confirmed: true });
    request.flush({});
  });
});
