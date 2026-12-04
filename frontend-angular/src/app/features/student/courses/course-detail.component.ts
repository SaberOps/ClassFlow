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
    @if (loading()) {
      <section class="course-state" role="status">
        <span class="loader" aria-hidden="true"></span>
        Chargement du cours…
      </section>
    }
    @if (error()) { <p class="error-banner" role="alert">{{ error() }}</p> }
    @if (course(); as c) {
      <article class="course-detail">
        <header class="course-hero">
          <a class="back-link" routerLink="/student/courses"><span aria-hidden="true">←</span> Retour à mes cours</a>
          <div class="hero-content">
            <div class="hero-copy">
              <span class="course-code">{{ c.code }}</span>
              <h1>{{ c.title }}</h1>
              <div class="teacher">
                <span class="teacher-mark" aria-hidden="true">♙</span>
                <span class="teacher-copy">
                  <small>ENSEIGNANT</small>
                  <strong>{{ c.teacher.firstName }} {{ c.teacher.lastName }}</strong>
                  <span>{{ c.teacher.email }}</span>
                </span>
              </div>
            </div>
            <div class="course-stats" aria-label="Résumé du cours">
              <div class="stat"><strong>{{ c.tasks.length }}</strong><span>Tâches</span></div>
              <div class="stat"><strong>{{ c.resources.length }}</strong><span>Documents</span></div>
              <div class="stat"><strong>{{ c.assignments.length }}</strong><span>Devoirs</span></div>
            </div>
          </div>
        </header>

        @if (c.description || c.objectives) {
          <section class="summary-grid" aria-label="Présentation du cours">
            @if (c.description) {
              <article class="summary-card">
                <span class="section-icon" aria-hidden="true">◈</span>
                <div><h2>À propos du cours</h2><p>{{ c.description }}</p></div>
              </article>
            }
            @if (c.objectives) {
              <article class="summary-card">
                <span class="section-icon objective-icon" aria-hidden="true">◎</span>
                <div><h2>Objectifs</h2><p>{{ c.objectives }}</p></div>
              </article>
            }
          </section>
        }

        <div class="course-grid">
          <main class="primary-column">
            <section class="content-card task-card" aria-labelledby="course-tasks-title">
              <header class="section-heading">
                <div>
                  <p class="eyebrow">VOTRE PROGRESSION</p>
                  <h2 id="course-tasks-title">Tâches du cours</h2>
                </div>
                <span class="count-badge">{{ c.tasks.length }}</span>
              </header>
              @if (c.tasks.length === 0) {
                <div class="empty-state"><span aria-hidden="true">✓</span><p>Aucune tâche pour ce cours.</p></div>
              } @else {
                <ul class="task-list">
                  @for (task of c.tasks; track task.id) {
                    <li class="task-item" [class.completed]="task.completed">
                      <label class="task-check">
                        <input type="checkbox" [checked]="task.completed" [disabled]="savingTaskId() === task.id"
                          [attr.aria-label]="(task.completed ? 'Marquer comme à faire : ' : 'Marquer comme terminée : ') + task.title"
                          (change)="toggleTask(c.id, task, $event)" />
                        <span class="checkmark" aria-hidden="true"></span>
                      </label>
                      <div class="task-copy">
                        <div class="task-title-row">
                          <h3>{{ task.title }}</h3>
                          <span class="task-status">{{ task.completed ? 'Terminée' : 'À faire' }}</span>
                        </div>
                        @if (task.description) { <p>{{ task.description }}</p> }
                        <span class="due-date"><span aria-hidden="true">◷</span> Échéance : {{ task.dueAt | date:'dd/MM/yyyy, HH:mm' }}</span>
                      </div>
                    </li>
                  }
                </ul>
              }
            </section>
          </main>

          <aside class="secondary-column">
            <section class="content-card side-card" aria-labelledby="course-resources-title">
              <header class="section-heading">
                <div><p class="eyebrow">POUR APPRENDRE</p><h2 id="course-resources-title">Documents</h2></div>
                <span class="count-badge">{{ c.resources.length }}</span>
              </header>
              @if (c.resources.length === 0) {
                <div class="empty-state compact"><span aria-hidden="true">▧</span><p>Aucun document publié.</p></div>
              } @else {
                <ul class="link-list">
                  @for (r of c.resources; track r.id) {
                    <li>
                      <a class="resource-link" [href]="r.fileUrl" [download]="r.fileName">
                        <span class="link-icon" aria-hidden="true">↗</span>
                        <span class="link-copy"><strong>{{ r.title }}</strong><small>{{ r.fileName }}</small></span>
                        <span class="link-arrow" aria-hidden="true">›</span>
                      </a>
                    </li>
                  }
                </ul>
              }
            </section>

            <section class="content-card side-card" aria-labelledby="course-assignments-title">
              <header class="section-heading">
                <div><p class="eyebrow">À RENDRE</p><h2 id="course-assignments-title">Devoirs</h2></div>
                <span class="count-badge">{{ c.assignments.length }}</span>
              </header>
              @if (c.assignments.length === 0) {
                <div class="empty-state compact"><span aria-hidden="true">✓</span><p>Aucun devoir publié.</p></div>
              } @else {
                <ul class="link-list">
                  @for (a of c.assignments; track a.id) {
                    <li>
                      <a class="resource-link assignment-link" [routerLink]="['/student/assignments', a.id]">
                        <span class="link-icon" aria-hidden="true">▤</span>
                        <span class="link-copy"><strong>{{ a.title }}</strong><small>Échéance : {{ a.dueAt | date:'dd/MM/yyyy, HH:mm' }}</small></span>
                        <span class="link-arrow" aria-hidden="true">›</span>
                      </a>
                    </li>
                  }
                </ul>
              }
            </section>
          </aside>
        </div>
      </article>
    }
  `,
  styles: [`
    :host{display:block;max-width:1120px;margin:0 auto;color:#292a4d}
    *{box-sizing:border-box}
    .course-detail{display:grid;gap:18px}
    .course-hero{position:relative;overflow:hidden;padding:22px 26px 25px;border:1px solid #e6e3f4;border-radius:18px;background:linear-gradient(120deg,#fff 0%,#fbfaff 55%,#f0effb 100%);box-shadow:0 10px 30px rgb(46 42 100 / 5%)}
    .back-link{display:inline-flex;align-items:center;gap:7px;color:#625c9e;font-size:12px;font-weight:750;text-decoration:none}
    .back-link:hover{color:#393575;text-decoration:underline;text-underline-offset:3px}
    .back-link:focus-visible,.resource-link:focus-visible{outline:3px solid #a9a3df;outline-offset:3px;border-radius:6px}
    .hero-content{position:relative;z-index:1;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-top:27px}
    .hero-copy{min-width:0}
    .course-code{display:inline-flex;padding:5px 9px;border:1px solid #e3e0f4;border-radius:7px;color:#625c9e;background:#f5f3fd;font-size:10px;font-weight:850;letter-spacing:1px}
    h1{margin:11px 0 18px;color:#292a4d;font-size:clamp(27px,4vw,39px);letter-spacing:-1.3px;line-height:1.12;overflow-wrap:anywhere}
    .teacher{display:flex;align-items:center;gap:10px}
    .teacher-mark{display:grid;width:38px;height:38px;flex:none;place-items:center;border:1px solid #e4e1f1;border-radius:12px;color:#605a9c;background:#fff;font-size:18px}
    .teacher-copy{display:grid;gap:2px}
    .teacher-copy small{color:#817ca9;font-size:9px;font-weight:850;letter-spacing:1px}
    .teacher-copy strong{color:#373650;font-size:12px}
    .teacher-copy>span{color:#77758d;font-size:11px;overflow-wrap:anywhere}
    .course-stats{display:flex;flex:none;gap:8px}
    .stat{display:grid;min-width:78px;justify-items:center;gap:3px;padding:12px 10px;border:1px solid #e8e5f2;border-radius:12px;background:rgb(255 255 255 / 82%)}
    .stat strong{color:#393575;font-size:19px;line-height:1}
    .stat span{color:#77758d;font-size:10px;font-weight:650}
    .summary-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
    .summary-card,.content-card{min-width:0;border:1px solid #e8e6f2;border-radius:15px;background:#fff;box-shadow:0 6px 22px rgb(48 43 112 / 3%)}
    .summary-card{display:flex;align-items:flex-start;gap:12px;padding:17px}
    .section-icon{display:grid;width:34px;height:34px;flex:none;place-items:center;border-radius:10px;color:#5e579d;background:#f0effb;font-size:17px}
    .objective-icon{color:#387b62;background:#edf7f1}
    .summary-card h2{margin:1px 0 6px;color:#393750;font-size:13px}
    .summary-card p{margin:0;color:#6f6d82;font-size:12px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}
    .course-grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(270px,.8fr);align-items:start;gap:15px}
    .primary-column,.secondary-column{display:grid;min-width:0;gap:15px}
    .content-card{padding:19px}
    .section-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
    .eyebrow{margin:0 0 4px;color:#7771b4;font-size:9px;font-weight:850;letter-spacing:1.2px}
    .section-heading h2{margin:0;color:#34324f;font-size:17px;letter-spacing:-.3px}
    .count-badge{display:grid;width:30px;height:30px;flex:none;place-items:center;border:1px solid #e8e5f3;border-radius:9px;color:#625ba5;background:#f6f5fc;font-size:11px;font-weight:800}
    .task-list,.link-list{display:grid;gap:9px;margin:0;padding:0;list-style:none}
    .task-item{display:flex;align-items:flex-start;gap:12px;padding:14px;border:1px solid #eeedf5;border-radius:12px;background:#fff;transition:border-color .16s ease,background .16s ease}
    .task-item:hover{border-color:#d6d2ed;background:#fcfbff}
    .task-item.completed{border-color:#e2eee7;background:#f9fcfa}
    .task-check{position:relative;display:grid;width:20px;height:20px;flex:none;place-items:center;margin-top:1px;cursor:pointer}
    .task-check input{position:absolute;width:20px;height:20px;margin:0;opacity:0;cursor:pointer}
    .checkmark{display:grid;width:19px;height:19px;place-items:center;border:1.5px solid #c9c6d9;border-radius:6px;background:#fff;transition:background .15s ease,border-color .15s ease}
    .task-check input:checked+.checkmark{border-color:#438263;background:#438263}
    .task-check input:checked+.checkmark::after{width:8px;height:4px;border-bottom:2px solid #fff;border-left:2px solid #fff;content:"";transform:rotate(-45deg) translate(1px,-1px)}
    .task-check input:focus-visible+.checkmark{outline:3px solid rgb(117 108 188 / 25%);outline-offset:2px}
    .task-check input:disabled{cursor:wait}
    .task-copy{min-width:0;flex:1}
    .task-title-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
    .task-title-row h3{margin:0;color:#393750;font-size:13px;line-height:1.45;overflow-wrap:anywhere}
    .completed .task-title-row h3{color:#777d79;text-decoration:line-through;text-decoration-color:#aab8ae}
    .task-status{flex:none;padding:4px 7px;border-radius:20px;color:#8b6735;background:#fff5e8;font-size:9px;font-weight:800;white-space:nowrap}
    .completed .task-status{color:#397454;background:#eaf5ee}
    .task-copy p{margin:6px 0 0;color:#747286;font-size:11px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}
    .due-date{display:flex;align-items:center;gap:5px;margin-top:9px;color:#858297;font-size:10px}
    .due-date span{color:#7771b4;font-size:13px}
    .side-card{padding:17px}
    .side-card .section-heading{margin-bottom:10px}
    .link-list{gap:7px}
    .resource-link{display:flex;min-width:0;align-items:center;gap:9px;padding:10px;border:1px solid #efedf5;border-radius:10px;color:inherit;background:#fff;text-decoration:none;transition:border-color .15s ease,background .15s ease}
    .resource-link:hover{border-color:#d5d1ec;background:#faf9ff}
    .link-icon{display:grid;width:30px;height:30px;flex:none;place-items:center;border-radius:9px;color:#5f589e;background:#f1effb;font-size:14px}
    .assignment-link .link-icon{color:#9a6938;background:#fff4e7}
    .link-copy{display:grid;min-width:0;gap:3px;flex:1}
    .link-copy strong{overflow:hidden;color:#3b3956;font-size:11px;text-overflow:ellipsis;white-space:nowrap}
    .link-copy small{overflow:hidden;color:#858297;font-size:9px;text-overflow:ellipsis;white-space:nowrap}
    .link-arrow{color:#9b97b1;font-size:19px;line-height:1}
    .empty-state{display:grid;min-height:145px;justify-items:center;align-content:center;gap:8px;padding:16px;border:1px dashed #dedced;border-radius:12px;color:#77758d;background:#fcfbff;text-align:center}
    .empty-state>span{display:grid;width:34px;height:34px;place-items:center;border-radius:10px;color:#7068b5;background:#efedfb;font-size:17px}
    .empty-state p{margin:0;font-size:11px;line-height:1.5}
    .empty-state.compact{min-height:95px;padding:12px}
    .empty-state.compact>span{width:28px;height:28px;font-size:14px}
    .course-state{display:flex;min-height:160px;align-items:center;justify-content:center;gap:10px;border:1px solid #e8e6f2;border-radius:15px;color:#77758d;background:#fff;font-size:12px}
    .loader{width:17px;height:17px;border:2px solid #dedcf0;border-top-color:#6f67b2;border-radius:50%;animation:spin .8s linear infinite}
    @keyframes spin{to{transform:rotate(360deg)}}
    .error-banner{margin:0 0 14px;padding:12px 14px;border-radius:10px;color:#943b38;background:#fff0ef;font-size:12px}
    @media(max-width:850px){.course-grid{grid-template-columns:minmax(0,1.1fr) minmax(240px,.9fr)}.course-hero{padding:20px}.content-card{padding:16px}}
    @media(max-width:680px){.course-detail{gap:13px}.course-hero{padding:17px;border-radius:14px}.hero-content{align-items:flex-start;flex-direction:column;gap:18px;margin-top:21px}.course-stats{width:100%}.stat{min-width:0;flex:1}.summary-grid,.course-grid{grid-template-columns:1fr}.course-grid{gap:13px}.primary-column,.secondary-column{gap:13px}.content-card{padding:15px}.task-item{padding:11px}.section-heading h2{font-size:16px}}
    @media(max-width:380px){.task-title-row{align-items:flex-start;flex-direction:column;gap:6px}.task-status{order:1}.teacher-copy>span{max-width:235px}}
    @media(prefers-reduced-motion:reduce){.loader{animation-duration:2s}.task-item,.resource-link{transition:none}}
  `]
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
