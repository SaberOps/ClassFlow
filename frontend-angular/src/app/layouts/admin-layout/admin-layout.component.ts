import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-shell" [class.mobile-more-open]="mobileMoreOpen()">
      <aside class="sidebar" aria-label="Navigation administration">
        <a class="brand" routerLink="/admin/home" aria-label="ClassFlow, accueil administration">
          <span class="brand-mark" aria-hidden="true">CF</span>
          <span class="brand-copy">ClassFlow<small>ADMINISTRATION</small></span>
        </a>

        <p class="nav-caption">ESPACE DE TRAVAIL</p>
        <nav class="primary-nav" aria-label="Fonctionnalités principales">
          <a routerLink="/admin/home" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>
            <span>Vue d’ensemble</span>
          </a>
          <a routerLink="/admin/users" routerLinkActive="active">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.25"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3.2 3.2 0 0 1 0 6.2M17 14a4.7 4.7 0 0 1 3.5 4.5"/></svg>
            <span>Utilisateurs</span>
          </a>
          <a routerLink="/admin/filieres" routerLinkActive="active">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5h16M6 19V8.5l6-4 6 4V19M9.5 19v-5h5v5M9 9.5h.01M15 9.5h.01"/></svg>
            <span>Parcours &amp; cours</span>
          </a>
          <a routerLink="/admin/timetable" routerLinkActive="active">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17M8 13h3M8 16.5h3M14.5 13h2"/></svg>
            <span>Emploi du temps</span>
          </a>
        </nav>

        <p class="nav-caption secondary-caption">COMMUNICATION</p>
        <nav class="secondary-nav" aria-label="Communication et ressources">
          <a routerLink="/admin/announcements" routerLinkActive="active">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13.5V10a2 2 0 0 1 2-2h2.5l8-3v13l-8-3H6a2 2 0 0 1-2-1.5ZM8.5 15l1.2 4h3.1l-1.6-4M20 9a4.5 4.5 0 0 1 0 5"/></svg>
            <span>Annonces</span>
          </a>
          <a routerLink="/admin/request-documents" routerLinkActive="active">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h8l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1ZM14 3.5v4h4M8 12h8M8 16h8"/></svg>
            <span>Documents de demandes</span>
          </a>
          <a routerLink="/admin/requests" routerLinkActive="active"><span>Demandes étudiantes</span></a>
          <a routerLink="/admin/settings" routerLinkActive="active"><span>{{'nav.settings'|translate}}</span></a>
        </nav>

        <div class="sidebar-bottom">
          @if (logoutError()) { <p class="logout-error" role="alert">{{ logoutError() }}</p> }
          <div class="workspace-label"><span class="status-dot"></span><span>Session administration</span></div>
          <button class="logout-button" type="button" (click)="logout()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10M14 16l4-4-4-4M18 12H9"/></svg>
            Se déconnecter
          </button>
        </div>
      </aside>

      <div class="workspace">
        <header class="topbar">
          <div class="mobile-brand">
            <span class="brand-mark" aria-hidden="true">CF</span>
            <span>ClassFlow<small>ADMINISTRATION</small></span>
          </div>
          <div class="page-context">
            <span class="context-label">ESPACE ADMINISTRATIF</span>
            <h1>{{ pageTitle() }}</h1>
          </div>
          <div class="topbar-actions">
            <span class="today-label">Pilotage du campus</span>
            <span class="avatar" aria-hidden="true">AD</span>
            <button class="mobile-logout" type="button" (click)="logout()">Sortir</button>
          </div>
        </header>

        <nav class="mobile-primary" aria-label="Navigation principale mobile">
          <a routerLink="/admin/home" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Accueil</a>
          <a routerLink="/admin/users" routerLinkActive="active">Utilisateurs</a>
          <a routerLink="/admin/filieres" routerLinkActive="active">Parcours</a>
          <a routerLink="/admin/timetable" routerLinkActive="active">Planning</a>
          <button type="button" (click)="toggleMobileMore()" [attr.aria-expanded]="mobileMoreOpen()" aria-controls="admin-mobile-more">
            {{ mobileMoreOpen() ? 'Moins' : 'Plus' }}
          </button>
        </nav>
        <nav id="admin-mobile-more" class="mobile-secondary" aria-label="Autres fonctionnalités" [attr.hidden]="!mobileMoreOpen() ? '' : null">
          <a routerLink="/admin/announcements" routerLinkActive="active">Annonces</a>
          <a routerLink="/admin/request-documents" routerLinkActive="active">Documents</a>
          <a routerLink="/admin/requests" routerLinkActive="active">Demandes</a>
          <a routerLink="/admin/settings" routerLinkActive="active">{{'nav.settings'|translate}}</a>
        </nav>

        <main class="content"><router-outlet /></main>
      </div>
    </div>
  `,
  styles: [`
    :host{display:block;min-height:100vh;color:var(--cf-ink,#182230);font-family:"Onest","Segoe UI",sans-serif}
    *{box-sizing:border-box}
    .admin-shell{display:grid;grid-template-columns:252px minmax(0,1fr);min-height:100vh;background:var(--cf-background,#f5f7fb)}
    .sidebar{position:sticky;top:0;display:flex;height:100vh;min-height:580px;flex-direction:column;padding:22px 15px 16px;border-right:1px solid #e5eaf1;background:#fff}
    .brand{display:flex;align-items:center;gap:11px;padding:1px 7px 28px;color:#182230;font-size:16px;font-weight:800;letter-spacing:-.04em;text-decoration:none}
    .brand-mark{display:grid;width:38px;height:38px;flex:none;place-items:center;border-radius:12px;color:#fff;background:linear-gradient(145deg,#175cd3,#0e7c86);font-size:12px;font-weight:850;letter-spacing:-.04em;box-shadow:0 5px 13px rgb(23 92 211 / 20%)}
    .brand-copy small,.mobile-brand small{display:block;margin-top:3px;color:#7b8797;font-size:8px;font-weight:800;letter-spacing:.13em}
    .nav-caption{margin:0 10px 9px;color:#8b96a5;font-size:9px;font-weight:800;letter-spacing:.12em}
    .secondary-caption{margin-top:25px}
    nav.primary-nav,nav.secondary-nav{display:grid;gap:4px}
    .sidebar nav a,.logout-button{display:flex;min-height:44px;align-items:center;gap:11px;padding:9px 11px;border:1px solid transparent;border-radius:10px;color:#5e6b7c;background:transparent;font:inherit;font-size:12px;font-weight:650;text-align:left;text-decoration:none;transition:background-color 160ms ease,color 160ms ease,border-color 160ms ease}
    .sidebar nav a svg,.logout-button svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.7}
    .sidebar nav a:hover,.logout-button:hover{color:#175cd3;background:#f2f6fc}
    .sidebar nav a.active{border-color:#d7e5fb;color:#174ea6;background:#edf4ff}
    .sidebar nav a:focus-visible,.logout-button:focus-visible,.mobile-primary a:focus-visible,.mobile-primary button:focus-visible,.mobile-secondary a:focus-visible{outline:3px solid #84adff;outline-offset:2px}
    .sidebar-bottom{display:grid;gap:10px;margin-top:auto;padding-top:16px;border-top:1px solid #edf0f5}
    .workspace-label{display:flex;align-items:center;gap:8px;padding:0 10px;color:#778393;font-size:10px}
    .status-dot{width:7px;height:7px;border-radius:50%;background:#1b9b6d;box-shadow:0 0 0 3px #e4f6ee}
    .logout-button{width:100%;cursor:pointer}
    .logout-error{margin:0;padding:9px 10px;border-radius:8px;color:#9f3028;background:#fff0ee;font-size:11px;line-height:1.45}
    .workspace{min-width:0}
    .topbar{position:sticky;z-index:5;top:0;display:flex;min-height:78px;align-items:center;justify-content:space-between;gap:20px;padding:13px clamp(20px,3vw,42px);border-bottom:1px solid #e7ebf1;background:rgb(255 255 255 / 95%);backdrop-filter:blur(14px)}
    .page-context{min-width:0}.context-label{color:#8190a1;font-size:9px;font-weight:800;letter-spacing:.13em}.page-context h1{overflow:hidden;margin:3px 0 0;color:#182230;font-size:18px;font-weight:750;letter-spacing:-.025em;text-overflow:ellipsis;white-space:nowrap}
    .topbar-actions{display:flex;align-items:center;gap:13px}.today-label{color:#778393;font-size:11px;font-weight:600}.avatar{display:grid;width:34px;height:34px;place-items:center;border:1px solid #d9e6f6;border-radius:50%;color:#175cd3;background:#eef5ff;font-size:10px;font-weight:850}.mobile-logout{display:none;min-height:40px;padding:0 11px;border:1px solid #e0e6ee;border-radius:9px;color:#566477;background:#fff;font:inherit;font-size:11px;font-weight:700}
    .content{width:100%;max-width:1500px;margin:0 auto;padding:24px clamp(18px,3vw,42px) 44px}
    .mobile-brand,.mobile-primary,.mobile-secondary{display:none}
    @media(max-width:850px){.admin-shell{grid-template-columns:218px minmax(0,1fr)}.sidebar{padding-inline:11px}.topbar{padding-inline:20px}.today-label{display:none}}
    @media(max-width:680px){.admin-shell{display:block;min-height:100dvh}.sidebar{position:static;height:auto;min-height:0;padding:10px 14px 9px;border-right:0;border-bottom:1px solid #e5eaf1}.sidebar>.brand{display:none}.nav-caption,.sidebar nav,.sidebar-bottom{display:none}.workspace{min-width:0}.topbar{position:static;min-height:64px;padding:9px 15px}.mobile-brand{display:flex;align-items:center;gap:9px;color:#182230;font-size:13px;font-weight:800}.mobile-brand .brand-mark{width:32px;height:32px;border-radius:10px}.mobile-brand small{font-size:7px}.page-context{display:none}.topbar-actions{margin-left:auto}.mobile-logout{display:inline-flex;align-items:center;justify-content:center;cursor:pointer}.mobile-primary{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;padding:0 10px 10px;background:#fff}.mobile-primary a,.mobile-primary button{display:grid;min-width:0;min-height:44px;place-items:center;padding:6px 3px;border:1px solid #e7ebf1;border-radius:9px;color:#596779;background:#fff;font:inherit;font-size:9px;font-weight:700;text-decoration:none}.mobile-primary .active{border-color:#d7e5fb;color:#174ea6;background:#edf4ff}.mobile-primary button{cursor:pointer}.mobile-secondary:not([hidden]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:0 10px 10px;background:#fff}.mobile-secondary a{display:flex;min-height:44px;align-items:center;padding:0 12px;border:1px solid #e7ebf1;border-radius:9px;color:#596779;background:#fff;font-size:11px;font-weight:650;text-decoration:none}.mobile-secondary a.active{border-color:#d7e5fb;color:#174ea6;background:#edf4ff}.content{padding:17px 13px 30px}}
    @media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition-duration:.01ms!important}}
  `],
})
export class AdminLayoutComponent {
  private readonly auth = inject(AuthService);
  private readonly locale = inject(LocaleService);
  private readonly router = inject(Router);
  readonly mobileMoreOpen = signal(false);
  readonly logoutError = signal('');

  constructor() { this.locale.loadPreferences(); }

  pageTitle(): string {
    const path = this.router.url.split('?')[0];
    if (path.includes('/users')) return 'Gestion des utilisateurs';
    if (path.includes('/filieres')) return 'Parcours et catalogue des cours';
    if (path.includes('/timetable')) return 'Emploi du temps';
    if (path.includes('/announcements')) return 'Annonces';
    if (path.includes('/request-documents')) return 'Documents de demandes';
    if (path.includes('/requests')) return 'Demandes étudiantes';
    return 'Vue d’ensemble';
  }

  toggleMobileMore(): void {
    this.mobileMoreOpen.update((open) => !open);
  }

  logout(): void {
    this.logoutError.set('');
    this.auth.logout().subscribe({
      next: () => void this.router.navigateByUrl('/login'),
      error: () => this.logoutError.set('La déconnexion n’a pas abouti. Réessayez.'),
    });
  }
}
