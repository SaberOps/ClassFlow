import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StudentApiService } from '../../../core/services/student-api.service';
import { CourseDetail } from '../../../shared/models/student.model';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    @if (loading()) { <p role="status">Chargement du cours…</p> }\n    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }\n    @if (course(); as c) {
      <h1>{{ c.title }}</h1>
      <h2>Tâches du cours</h2>
      @if (c.tasks.length === 0) { <p>Aucune tâche pour ce cours.</p> }
      <ul>
        @for (task of c.tasks; track task.id) {
          <li>
            <label>
              <input type="checkbox" [checked]="task.completed" [disabled]="savingTaskId() === task.id"
                     (change)="toggleTask(c.id, task, $event)" />
              {{ task.title }} — {{ task.completed ? 'Fait' : 'À faire' }}
            </label>
            @if (task.description) { <p>{{ task.description }}</p> }
            <p>Échéance : {{ task.dueAt | date:'short' }}</p>
          </li>
        }
      </ul>
      <p>{{ c.teacher.firstName }} {{ c.teacher.lastName }} · {{ c.teacher.email }}</p>
      <p>{{ c.description }}</p>
      <p>{{ c.objectives }}</p>
      <h2>Documents</h2>
      <ul>@for (r of c.resources; track r.id) { <li><a [href]="r.fileUrl" [download]="r.fileName">{{ r.title }}</a></li> }</ul>\n      @if (c.resources.length===0) { <p>Aucun document publié pour ce cours.</p> }
      <h2>Devoirs</h2>
      <ul>@for (a of c.assignments; track a.id) { <li><a [routerLink]="['/student/assignments', a.id]">{{ a.title }}</a> — {{ a.dueAt | date:'short' }}</li> }</ul>\n      @if (c.assignments.length===0) { <p>Aucun devoir publié pour ce cours.</p> }
    }
  `
})
export class CourseDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(StudentApiService);
  readonly course = signal<CourseDetail | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly savingTaskId = signal<number | null>(null);

  toggleTask(courseId: number, task: CourseDetail['tasks'][number], event: Event) {
    const checkbox = event.target as HTMLInputElement;
    const completed = checkbox.checked;
    this.savingTaskId.set(task.id);
    this.api.setCourseTaskCompletion(courseId, task.id, completed).subscribe({
      next: result => {
        this.course.update(course => course ? {
          ...course,
          tasks: course.tasks.map(item => item.id === result.taskId
            ? { ...item, completed: result.completed } : item),
        } : course);
        this.savingTaskId.set(null);
      },
      error: () => {
        checkbox.checked = task.completed;
        this.error.set('Impossible de mettre à jour cette tâche.');
        this.savingTaskId.set(null);
      },
    });
  }

  ngOnInit() {
    this.api.course(Number(this.route.snapshot.paramMap.get('id'))).subscribe({
      next: course => {
        this.course.set(course);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger ce cours.');
        this.loading.set(false);
      },
    });
  }
}
