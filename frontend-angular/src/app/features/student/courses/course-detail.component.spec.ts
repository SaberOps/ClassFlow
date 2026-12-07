import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { StudentApiService } from '../../../core/services/student-api.service';
import { CourseDetailComponent } from './course-detail.component';

describe('CourseDetailComponent', () => {
  it('renders enrolled course content and preserves the downloadable filename', () => {
    const api = jasmine.createSpyObj<StudentApiService>('StudentApiService', ['course']);
    api.course.and.returnValue(of({
      id: 41,
      code: 'CS-1',
      title: 'Computer Science',
      description: 'Course overview',
      teacher: { id: 8, firstName: 'Grace', lastName: 'Hopper', email: 'grace@fst.utm.tn' },
      resources: [{
        id: 57,
        title: 'Lecture slides',
        fileName: 'lecture-original.pdf',
        fileUrl: '/api/files/57',
        publishedAt: '2026-12-07T10:00:00Z',
      }],
      assignments: [],
      tasks: [],
    }));
    TestBed.configureTestingModule({
      imports: [CourseDetailComponent],
      providers: [
        provideRouter([]),
        { provide: StudentApiService, useValue: api },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '41' }) } } },
      ],
    });
    const fixture = TestBed.createComponent(CourseDetailComponent);
    fixture.detectChanges();

    expect(api.course).toHaveBeenCalledWith(41);
    expect(fixture.nativeElement.textContent).toContain('Computer Science');
    expect(fixture.nativeElement.textContent).toContain('Grace Hopper');
    const downloadLink = fixture.nativeElement.querySelector('a.resource-link') as HTMLAnchorElement;
    expect(downloadLink.getAttribute('href')).toBe('/api/files/57');
    expect(downloadLink.getAttribute('download')).toBe('lecture-original.pdf');
  });
});
