import { Component, OnInit, inject, signal } from '@angular/core';
import { DestroyRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../auth/auth.service';
import { StudentApiService } from '../../core/services/student-api.service';
import { CfIconComponent } from '../../shared/icon/cf-icon.component';
import { LocaleService } from '../../core/i18n/locale.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  selector: 'app-student-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule, CfIconComponent, TranslatePipe],
  template: `
    <div class="layout" [class.more-open]="mobileMoreOpen()">
      <aside aria-label="Espace étudiant">
        <a class="brand" routerLink="/student/dashboard">
          <span class="brand-mark" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
          <span>ClassFlow<small>ESPACE ÉTUDIANT</small></span>
        </a>
        <p class="nav-label">MENU PRINCIPAL</p>
        <nav class="primary-nav" aria-label="Navigation principale étudiant">
          <a routerLink="/student/dashboard" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }"><cf-icon name="dashboard"/>{{'nav.dashboard'|translate}}</a>
          <a routerLink="/student/courses" routerLinkActive="on"><cf-icon name="book"/>{{'nav.courses'|translate}}</a>
          <a routerLink="/student/assignments" routerLinkActive="on"><cf-icon name="checklist"/>{{'nav.assignments'|translate}}</a>
          <a routerLink="/student/timetable" routerLinkActive="on"><cf-icon name="calendar"/>{{'nav.timetable'|translate}}</a>
          <a routerLink="/student/attendance" routerLinkActive="on"><cf-icon name="attendance"/>{{'nav.attendance'|translate}}</a>
        </nav>
        <button class="more-toggle" type="button" (click)="toggleMobileMore()"
          [attr.aria-expanded]="mobileMoreOpen()" aria-controls="student-secondary-nav">
          {{ mobileMoreOpen() ? 'Réduire le menu' : 'Plus de fonctionnalités' }}
        </button>
        <nav id="student-secondary-nav" class="secondary-nav" aria-label="Autres fonctionnalités étudiant"
          [attr.hidden]="!mobileMoreOpen() ? '' : null">
          <a routerLink="/student/grades" routerLinkActive="on"><cf-icon name="grades"/>{{'nav.grades'|translate}}</a>
          <a routerLink="/student/requests" routerLinkActive="on">{{'nav.requests'|translate}}</a>
          <a routerLink="/student/request-documents" routerLinkActive="on"><cf-icon name="document"/>Documents</a>
          <a routerLink="/student/notifications" routerLinkActive="on"><cf-icon name="bell"/>Notifications <b>{{ unread() }}</b></a>
          <a routerLink="/student/teachers" routerLinkActive="on"><cf-icon name="users"/>Enseignants</a>
          <a routerLink="/student/messages" routerLinkActive="on"><cf-icon name="chat"/>Mini-chat</a>
          <a routerLink="/student/feed" routerLinkActive="on"><cf-icon name="feed"/>Fil d’actualités</a>
        </nav>
        <div class="bottom">
          <a routerLink="/student/profile" routerLinkActive="on"><cf-icon name="profile"/>Mon profil</a>
          <a routerLink="/student/settings" routerLinkActive="on">Préférences</a>
          <button type="button" (click)="logout()"><cf-icon name="logout"/>Déconnexion</button>
        </div>
      </aside>
      <main>
        <header class="workspace-toolbar">
          <div class="toolbar-context">
            <span class="context-mark" aria-hidden="true">✦</span>
            <div><p>ESPACE ÉTUDIANT</p><strong>{{ pageTitle() }}</strong></div>
          </div>
          <form class="workspace-search" role="search" (ngSubmit)="searchWorkspace()">
            <label class="sr-only" for="workspace-search">Rechercher dans le périmètre choisi</label>
            <span aria-hidden="true">⌕</span>
            <input id="workspace-search" name="workspaceSearch" [(ngModel)]="workspaceQuery"
              placeholder="Saisir un mot-clé…" autocomplete="off">
            <label class="sr-only" for="workspace-search-scope">Périmètre de recherche</label>
            <select id="workspace-search-scope" name="workspaceSearchScope" [(ngModel)]="workspaceSearchScope"
              aria-label="Périmètre de recherche">
              <option value="courses">Cours</option>
              <option value="documents">Documents</option>
            </select>
            <button type="submit">Rechercher</button>
          </form>
          <div class="toolbar-links">
            <a routerLink="/student/courses">Mes cours</a>
            <a routerLink="/student/request-documents">Documents</a>
          </div>
        </header>
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; color: #182230; font-family: Onest, "Segoe UI", Arial, sans-serif; }
    * { box-sizing: border-box; }

    .layout {
      display: flex;
      min-height: 100vh;
      background: #f5f7fb;
    }

    aside {
      position: sticky;
      top: 0;
      display: flex;
      width: 258px;
      height: 100vh;
      flex: 0 0 auto;
      flex-direction: column;
      overflow-y: auto;
      padding: 23px 15px 16px;
      color: #5e6b7c;
      border-right: 1px solid #e5eaf1;
      background: #fff;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 4px 8px 27px;
      color: #182230;
      font-size: 17px;
      font-weight: 750;
      letter-spacing: -.5px;
      text-decoration: none;
    }

    .brand small {
      display: block;
      margin-top: 3px;
      color: #7b8797;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 1.4px;
    }

    .brand-mark, .mobile-mark {
      display: grid;
      width: 34px;
      height: 34px;
      flex: 0 0 auto;
      grid-template-columns: repeat(2, 1fr);
      gap: 3px;
      padding: 5px;
      border: 1px solid #d7e5fb;
      border-radius: 10px;
      background: #edf4ff;
    }

    .brand-mark span, .mobile-mark span { border-radius: 3px; background: #175cd3; }
    .nav-label { margin: 0 10px 10px; color: #8b96a5; font-size: 9px; font-weight: 800; letter-spacing: .12em; }
    nav { display: grid; gap: 4px; }

    nav a, .bottom > a, .bottom button {
      display: flex;
      min-height: 44px;
      align-items: center;
      gap: 11px;
      padding: 9px 11px;
      border: 1px solid transparent;
      border-radius: 10px;
      color: #5e6b7c;
      font-size: 12px;
      font-weight: 550;
      text-decoration: none;
      transition: transform 170ms ease, color 170ms ease, background 170ms ease, border-color 170ms ease;
    }

    nav a:hover, .bottom > a:hover, .bottom button:hover {
      color: #175cd3;
      background: #f2f6fc;
    }

    nav a.on, .bottom > a.on {
      border-color: #d7e5fb;
      color: #174ea6;
      background: #edf4ff;
    }

    nav a:focus-visible, .bottom a:focus-visible, .bottom button:focus-visible {
      outline: 3px solid #84adff;
      outline-offset: 2px;
    }

    nav a b { margin-left: auto; padding: 2px 7px; border: 1px solid #d7e5fb; border-radius: 20px; color: #174ea6; background: #edf4ff; font-size: 10px; }
    .more-toggle { display: none; }
    .bottom { display: grid; gap: 4px; margin-top: auto; padding-top: 14px; border-top: 1px solid #edf0f5; }
    .bottom button { width: 100%; border: 0; background: transparent; cursor: pointer; font: inherit; text-align: left; }
    main { min-width: 0; flex: 1; padding: 0 34px 30px; }
    .workspace-toolbar { position: sticky; z-index: 4; top: 0; display: flex; min-height: 82px; align-items: center; gap: 20px; margin: 0 -34px 28px; padding: 14px 34px; border-bottom: 1px solid #eae8f3; background: rgb(255 255 255 / 94%); box-shadow: 0 5px 20px rgb(40 38 88 / 3%); }
    .toolbar-context { display: flex; min-width: 175px; align-items: center; gap: 10px; }
    .toolbar-context p { margin: 0 0 4px; color: #175cd3; font-size: 11px; font-weight: 800; letter-spacing: 1.1px; }
    .toolbar-context strong { color: #182230; font-size: 14px; letter-spacing: -.3px; }
    .context-mark { display: grid; width: 35px; height: 35px; place-items: center; border: 1px solid #dbe8fb; border-radius: 11px; color: #175cd3; background: #edf4ff; font-size: 16px; }
    .workspace-search { display: flex; height: 42px; min-width: 180px; flex: 1; align-items: center; gap: 9px; padding: 0 7px 0 12px; border: 1px solid #e4e2ef; border-radius: 10px; background: #f9f9fd; }
    .workspace-search:focus-within { border-color: #84adff; box-shadow: 0 0 0 3px rgb(23 92 211 / 12%); }
    .workspace-search > span { color: #175cd3; font-size: 21px; line-height: 1; }
    .workspace-search input { width: 100%; min-width: 0; flex: 1; border: 0; outline: 0; color: #353450; background: transparent; font: inherit; font-size: 12px; }
    .workspace-search input::placeholder { color: #9491a5; }
    .workspace-search select { min-width: 100px; height: 30px; padding: 0 7px; border: 1px solid #dedbea; border-radius: 7px; color: #4b477a; background: #fff; font: inherit; font-size: 12px; }
    .workspace-search button { min-height: 38px; padding: 0 11px; border: 0; border-radius: 8px; color: #fff; background: #175cd3; font-size: 12px; font-weight: 750; cursor: pointer; }
    .toolbar-links { display: flex; align-items: center; gap: 13px; white-space: nowrap; }
    .toolbar-links a { color: #175cd3; font-size: 12px; font-weight: 700; text-decoration: none; }
    .toolbar-links a:hover { color: #0b4aa8; text-decoration: underline; text-underline-offset: 3px; }
    .workspace-search button:focus-visible, .workspace-search select:focus-visible, .workspace-search input:focus-visible, .toolbar-links a:focus-visible { outline: 3px solid #84adff; outline-offset: 2px; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }

    @media (max-width: 760px) {
      .layout { display: block; }
      aside { position: static; width: auto; height: auto; overflow: visible; padding: 12px 14px 10px; }
      .brand { padding: 0 4px 11px; }
      .nav-label { display: none; }
      nav.primary-nav { grid-template-columns: repeat(5, minmax(0,1fr)); gap: 5px; }
      nav.primary-nav a { display: grid; min-width: 0; min-height: 48px; justify-items: center; gap: 4px; padding: 6px 3px; font-size: 9px; line-height: 1.15; text-align: center; }
      nav.primary-nav a cf-icon { width: 17px; height: 17px; }
      nav.secondary-nav { display: none; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 5px; margin-top: 6px; }
      .more-open nav.secondary-nav:not([hidden]) { display: grid; }
      nav.secondary-nav a { min-width: 0; min-height: 44px; padding: 6px; font-size: 10px; }
      .more-toggle { display: block; width: 100%; min-height: 40px; margin: 5px 0 0; padding: 7px 10px; border: 1px solid #e7ebf1; border-radius: 9px; color: #596779; background: #fff; font: inherit; font-size: 11px; font-weight: 700; cursor: pointer; }
      .more-toggle:focus-visible { outline: 3px solid #84adff; outline-offset: 2px; }
      .bottom { grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 6px; padding-top: 8px; }
      .bottom > a, .bottom button { justify-content: center; min-height: 44px; padding: 8px 6px; font-size: 11px; }
      main { padding: 0 14px 17px; }
      .workspace-toolbar { position: static; flex-wrap: wrap; gap: 11px; margin: 0 -14px 18px; padding: 12px 14px; }
      .toolbar-context { min-width: 0; flex: 1; }
      .toolbar-links { width: 100%; justify-content: flex-end; gap: 17px; }
      .workspace-search { order: 2; flex-basis: 100%; }
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; }
    }
  `]
})
export class StudentLayoutComponent implements OnInit {
  private readonly api = inject(StudentApiService);
  private readonly locale = inject(LocaleService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly unread = signal(0);
  readonly mobileMoreOpen = signal(false);
  workspaceQuery = '';
  workspaceSearchScope: 'courses' | 'documents' = 'courses';

  pageTitle(): string {
    const path = this.router.url.split('?')[0];
    if (path.includes('/request-documents')) return 'Documents de cours';
    if (path.includes('/courses')) return 'Mes cours';
    if (path.includes('/timetable')) return 'Emploi du temps';
    if (path.includes('/assignments')) return 'Devoirs';
    if (path.includes('/grades')) return 'Notes';
    return 'Votre espace d’apprentissage';
  }

  searchWorkspace(): void {
    const target = this.workspaceSearchScope === 'documents'
      ? '/student/request-documents'
      : '/student/courses';
    this.router.navigate([target], { queryParams: { q: this.workspaceQuery.trim() || null } });
  }

  ngOnInit() {
    this.locale.loadPreferences();
    this.refreshUnread();
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.workspaceQuery = params.get('q') ?? '';
      this.workspaceSearchScope = this.router.url.includes('/student/request-documents') ? 'documents' : 'courses';
    });
  }

  toggleMobileMore(): void {
    this.mobileMoreOpen.update((open) => !open);
  }

  refreshUnread() {
    this.api.unreadCount().subscribe({ next: c => this.unread.set(c.unread), error: () => this.unread.set(0) });
  }

  logout() {
    this.auth.logout().subscribe({
      next: () => this.router.navigateByUrl('/login'),
      error: () => this.router.navigateByUrl('/login')
    });
  }
}
