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

  it('creates a class together with its first student', () => {
    const firstStudent = {
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@classflow.test',
      nationalId: 'AB123456',
    };

    service.createClass(3, 'Year 1', firstStudent).subscribe();

    const request = http.expectOne('/api/admin/filieres/3/classes');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ name: 'Year 1', firstStudent });
    request.flush({ id: 9, name: 'Year 1', students: [] });
  });

  it('requests a class transfer for the selected student', () => {
    service.transferStudent(41, 12).subscribe();

    const request = http.expectOne('/api/admin/filieres/students/41/class');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ classId: 12 });
    request.flush({ id: 41, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@classflow.test' });
  });

  it('individually enrolls the selected student into a course', () => {
    service.enrollStudent(12, 41).subscribe();

    const request = http.expectOne('/api/admin/filieres/individual-enrollments');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ courseId: 12, studentId: 41 });
    request.flush(null);
  });
});
