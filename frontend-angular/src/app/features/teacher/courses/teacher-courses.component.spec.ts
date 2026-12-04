import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import {
  TeacherApiService, TeacherCourse, TeacherCourseTask, TeacherResource
} from '../../../core/services/teacher-api.service';
import { TeacherCoursesComponent } from './teacher-courses.component';

describe('TeacherCoursesComponent', () => {
  let fixture: ComponentFixture<TeacherCoursesComponent>;
  let component: TeacherCoursesComponent;
  let api: jasmine.SpyObj<TeacherApiService>;

  const courses: TeacherCourse[] = [
    { id: 101, code: 'MAT-1', title: 'Algèbre', className: 'Classe 2A' },
    { id: 202, code: 'PHY-1', title: 'Mécanique', className: 'Classe 3B' },
    { id: 103, code: 'MAT-2', title: 'Géométrie', className: 'Classe 2A' }
  ];

  beforeEach(() => {
    api = jasmine.createSpyObj<TeacherApiService>('TeacherApiService', [
      'courses', 'createCourse', 'courseStudents', 'resources', 'createResource', 'updateResource', 'deleteResource',
      'courseTasks', 'createCourseTask', 'updateCourseTask', 'deleteCourseTask', 'uploadFile'
    ]);
    api.courses.and.returnValue(of(courses));
    api.createCourse.and.returnValue(of({ id: 303, code: 'CF-303', title: 'Biologie' }));
    api.courseStudents.and.returnValue(of([{ id: 2, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.test' }]));
    api.resources.and.returnValue(of([]));
    api.courseTasks.and.returnValue(of([]));
    api.createResource.and.returnValue(of({} as TeacherResource));
    api.updateResource.and.returnValue(of({} as TeacherResource));
    api.deleteResource.and.returnValue(of(void 0));
    api.createCourseTask.and.returnValue(of({} as TeacherCourseTask));
    api.updateCourseTask.and.returnValue(of({} as TeacherCourseTask));
    api.deleteCourseTask.and.returnValue(of(void 0));
    api.uploadFile.and.returnValue(of({ id: 1, fileName: 'cours.pdf', url: '/api/files/1' }));

    TestBed.configureTestingModule({
      imports: [TeacherCoursesComponent],
      providers: [{ provide: TeacherApiService, useValue: api }]
    });
    fixture = TestBed.createComponent(TeacherCoursesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('groups courses into distinct class spaces and scopes the course selector', () => {
    expect(component.classSpaces().map(space => space.name)).toEqual(['Classe 2A', 'Classe 3B']);
    expect(component.visibleCourses().map(course => course.id)).toEqual([101, 103]);

    component.selectClass('Classe 3B');

    expect(component.visibleCourses().map(course => course.id)).toEqual([202]);
    expect(component.selectedCourseId()).toBe(202);
    expect(api.resources).toHaveBeenCalledWith(202);
  });

  it('creates content against the explicitly selected destination course', () => {
    component.newResource();
    component.selectFormClass('Classe 3B');
    component.title = 'Notes de mécanique';
    component.resourceType = 'LINK';
    component.fileUrl = 'https://example.test/lesson';

    component.saveResource();

    expect(api.createResource).toHaveBeenCalledWith(202, jasmine.objectContaining({
      title: 'Notes de mécanique',
      resourceType: 'LINK',
      fileUrl: 'https://example.test/lesson'
    }));
    expect(component.selectedClassName()).toBe('Classe 3B');
    expect(component.notice()).toContain('cours sélectionné');
  });

  it('creates a course and displays its enrolled-student roster within the selected course', () => {
    component.courseTitle = 'Biologie';
    component.courseDescription = 'Introduction';

    component.createCourse();

    expect(api.createCourse).toHaveBeenCalledWith({ title: 'Biologie', description: 'Introduction' });
    expect(component.selectedCourseId()).toBe(303);

    component.toggleRoster();

    expect(api.courseStudents).toHaveBeenCalledWith(303);
    expect(component.roster().map(student => student.email)).toEqual(['ada@example.test']);
  });

  it('creates, updates, and deletes tasks for the selected course', () => {
    const task: TeacherCourseTask = {
      id: 301, courseId: 101, title: 'Réviser le chapitre', description: 'Exercices 1 à 3',
      dueAt: '2026-12-10T12:00:00Z', createdAt: '2026-12-01T10:00:00Z'
    };
    const updatedTask = { ...task, title: 'Réviser les chapitres 1 et 2' };
    api.createCourseTask.and.returnValue(of(task));
    api.updateCourseTask.and.returnValue(of(updatedTask));

    expect(api.courseTasks).toHaveBeenCalledWith(101);
    component.newTask();
    component.taskTitle = task.title;
    component.taskDescription = task.description ?? '';
    component.taskDueAt = '2026-12-10T12:00';
    component.saveTask();

    expect(api.createCourseTask).toHaveBeenCalledWith(101, {
      title: task.title,
      description: task.description ?? undefined,
      dueAt: new Date('2026-12-10T12:00').toISOString()
    });
    expect(component.tasks()).toEqual([task]);

    component.editTask(task);
    component.taskTitle = updatedTask.title;
    component.saveTask();

    expect(api.updateCourseTask).toHaveBeenCalledWith(101, task.id, jasmine.objectContaining({
      title: updatedTask.title
    }));
    expect(component.tasks()).toEqual([updatedTask]);

    spyOn(window, 'confirm').and.returnValue(true);
    component.deleteTask(updatedTask);

    expect(api.deleteCourseTask).toHaveBeenCalledWith(101, task.id);
    expect(component.tasks()).toEqual([]);
  });
});
