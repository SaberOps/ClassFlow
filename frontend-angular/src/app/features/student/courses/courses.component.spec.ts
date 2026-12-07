import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { StudentApiService } from '../../../core/services/student-api.service';
import { CoursesComponent } from './courses.component';

describe('CoursesComponent', () => {
  it('renders only the course summaries returned for the student with teacher details', () => {
    const api = jasmine.createSpyObj<StudentApiService>('StudentApiService', ['courses']);
    api.courses.and.returnValue(of([{
      id: 41,
      code: 'CS-1',
      title: 'Computer Science',
      teacherName: 'Grace Hopper',
      teacherEmail: 'grace@fst.utm.tn',
    }]));
    TestBed.configureTestingModule({
      imports: [CoursesComponent],
      providers: [
        provideRouter([]),
        { provide: StudentApiService, useValue: api },
        { provide: ActivatedRoute, useValue: { queryParamMap: of(convertToParamMap({})) } },
      ],
    });
    const fixture = TestBed.createComponent(CoursesComponent);
    fixture.detectChanges();

    expect(api.courses).toHaveBeenCalledWith('');
    expect(fixture.nativeElement.textContent).toContain('Computer Science');
    expect(fixture.nativeElement.textContent).toContain('Grace Hopper');
    expect(fixture.nativeElement.querySelector('a.course-item')?.getAttribute('href')).toBe('/student/courses/41');
  });
});
