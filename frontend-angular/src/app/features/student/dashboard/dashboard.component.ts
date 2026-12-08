import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StudentApiService } from '../../../core/services/student-api.service';
import { AssignmentListItem, CourseSummary, NotificationItem, Profile } from '../../../shared/models/student.model';
import { CfIconComponent } from '../../../shared/icon/cf-icon.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, RouterLink, CfIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dashboard">
      <header class="welcome" aria-labelledby="student-welcome-title">
        <div class="welcome-copy">
          <p class="eyebrow">ESPACE ÉTUDIANT</p>
          <h1 id="student-welcome-title">Bonjour{{ profile()?.firstName ? ',' : '' }} <span>{{ profile()?.firstName || 'et bienvenue' }}</span></h1>
          <p>Retrouvez vos cours, vos échéances et les informations importantes de votre parcours.</p>
          <a class="hero-action" routerLink="/student/courses"><cf-icon name="book"/> Accéder à mes cours <span aria-hidden="true">→</span></a>
        </div>
        <aside class="next-up" aria-label="Prochaine échéance">
          <p class="eyebrow">À NE PAS MANQUER</p>
          @if (loading()) {
            <p class="next-title" role="status">Chargement de vos échéances…</p>
          } @else if (upcoming().length > 0) {
            <p class="next-title">{{ upcoming()[0].title }}</p>
            <p class="next-meta">{{ upcoming()[0].courseTitle }}</p>
            <time [attr.datetime]="upcoming()[0].dueAt">À rendre le {{ upcoming()[0].dueAt | date:'d MMMM yyyy à HH:mm' }}</time>
          } @else {
            <p class="next-title">Aucune échéance urgente</p>
            <p class="next-meta">Vous êtes à jour sur vos travaux à rendre.</p>
          }
          <a routerLink="/student/assignments">Voir mes devoirs <span aria-hidden="true">→</span></a>
        </aside>
      </header>

      @if (error()) { <div class="alert" role="alert"><span>{{ error() }}</span><button type="button" (click)="load()">Réessayer</button></div> }

      <section class="stats" aria-label="Résumé de votre activité">
        <a class="stat-card" routerLink="/student/courses"><span class="stat-icon"><cf-icon name="book"/></span><span class="stat-copy"><strong>{{ loading() ? '—' : courses().length }}</strong><span>Cours suivis</span></span><span class="stat-arrow" aria-hidden="true">→</span></a>
        <a class="stat-card" routerLink="/student/assignments"><span class="stat-icon"><cf-icon name="checklist"/></span><span class="stat-copy"><strong>{{ loading() ? '—' : todo() }}</strong><span>Travaux à rendre</span></span><span class="stat-arrow" aria-hidden="true">→</span></a>
        <a class="stat-card" routerLink="/student/notifications"><span class="stat-icon"><cf-icon name="bell"/></span><span class="stat-copy"><strong>{{ loading() ? '—' : unread() }}</strong><span>Notifications non lues</span></span><span class="stat-arrow" aria-hidden="true">→</span></a>
      </section>

      <nav class="quick-links" aria-label="Accès rapide">
        <a routerLink="/student/timetable"><cf-icon name="calendar"/><span><strong>Emploi du temps</strong><small>Retrouver vos prochaines séances</small></span><span class="quick-arrow" aria-hidden="true">→</span></a>
        <a routerLink="/student/grades"><cf-icon name="grades"/><span><strong>Mes notes</strong><small>Consulter vos résultats</small></span><span class="quick-arrow" aria-hidden="true">→</span></a>
        <a routerLink="/student/attendance"><cf-icon name="attendance"/><span><strong>Présences</strong><small>Suivre votre assiduité</small></span><span class="quick-arrow" aria-hidden="true">→</span></a>
      </nav>

      <div class="columns">
        <section class="panel" aria-labelledby="deadlines-title">
          <div class="section-heading"><div><p class="eyebrow">PLANIFIER</p><h2 id="deadlines-title">Prochaines échéances</h2></div><a routerLink="/student/assignments">Tous les devoirs <span aria-hidden="true">→</span></a></div>
          @if (loading()) { <p class="panel-status" role="status">Chargement des échéances…</p> }
          @else if (upcoming().length === 0) { <div class="empty"><span class="empty-icon"><cf-icon name="checklist"/></span><h3>Aucun travail à rendre</h3><p>Vos devoirs à venir apparaîtront ici.</p></div> }
          @else { <div class="assignment-list">
            @for (a of upcoming(); track a.id) {
              <a class="assignment" [routerLink]="['/student/assignments', a.id]">
                <span class="assignment-mark"><cf-icon name="document"/></span><span class="assignment-info"><strong>{{ a.title }}</strong><small>{{ a.courseTitle }}</small></span>
                <time [attr.datetime]="a.dueAt"><span>{{ a.dueAt | date:'d MMM' }}</span><small>{{ a.dueAt | date:'HH:mm' }}</small></time>
              </a>
            }
          </div> }
        </section>

        <section class="panel" aria-labelledby="notifications-title">
          <div class="section-heading"><div><p class="eyebrow">À LA UNE</p><h2 id="notifications-title">Actualités récentes</h2></div><a routerLink="/student/notifications">Tout voir <span aria-hidden="true">→</span></a></div>
          @if (loading()) { <p class="panel-status" role="status">Chargement des actualités…</p> }
          @else if (notes().length === 0) { <div class="empty"><span class="empty-icon"><cf-icon name="bell"/></span><h3>Vous êtes à jour</h3><p>Les nouvelles de vos cours apparaîtront ici.</p></div> }
          @else { <div class="notice-list">
            @for (n of notes(); track n.id) {
              <article class="notice" [class.is-unread]="!n.read"><span class="notice-dot" [class.unread]="!n.read" aria-hidden="true"></span><div class="notice-content"><div class="notice-heading"><strong>{{ n.title }}</strong>@if (!n.read) { <span class="new-badge">Non lue</span> }</div><p>{{ n.body || 'Ouvrez la notification pour en savoir plus.' }}</p><small>{{ n.createdAt | date:'d MMM yyyy · HH:mm' }}</small></div></article>
            }
          </div> }
        </section>
      </div>
    </div>
  `,
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(StudentApiService);
  readonly profile = signal<Profile | null>(null);
  readonly courses = signal<CourseSummary[]>([]);
  readonly upcoming = signal<AssignmentListItem[]>([]);
  readonly notes = signal<NotificationItem[]>([]);
  readonly todo = signal(0);
  readonly unread = signal(0);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit() {
    this.load();
  }

  load(): void {
    let completed = 0;
    this.loading.set(true);
    this.error.set('');
    const finish = () => { completed += 1; if (completed === 4) this.loading.set(false); };
    const fail = (message: string) => { if (!this.error()) this.error.set(message); finish(); };
    this.api.profile().subscribe({ next: p => this.profile.set(p), error: () => fail('Impossible de charger votre profil.') , complete: finish });
    this.api.courses().subscribe({ next: c => this.courses.set(c), error: () => fail('Impossible de charger vos cours.'), complete: finish });
    this.api.assignments().subscribe({
      next: list => {
        const pending = list.filter(a => a.status === 'TODO' || a.status === 'LATE');
        this.todo.set(pending.length);
        this.upcoming.set(pending.sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt)).slice(0, 5));
      },
      error: () => fail('Impossible de charger vos échéances.'),
      complete: finish
    });
    this.api.notifications().subscribe({
      next: list => { this.notes.set(list.slice(0, 5)); this.unread.set(list.filter(n => !n.read).length); },
      error: () => fail('Impossible de charger vos notifications.'),
      complete: finish
    });
  }
}
