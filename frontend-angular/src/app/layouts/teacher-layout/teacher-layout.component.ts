import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { TeacherApiService } from '../../core/services/teacher-api.service';
import { CfIconComponent } from '../../shared/icon/cf-icon.component';
import { LocaleService } from '../../core/i18n/locale.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  selector: 'app-teacher-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CfIconComponent, TranslatePipe],
  template: `
    <div class="layout">
      <aside aria-label="Espace enseignant">
        <a class="brand" routerLink="/teacher/dashboard">
          <span class="brand-mark" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
          <span>ClassFlow<small>ESPACE ENSEIGNANT</small></span>
        </a>
        <p class="nav-label">ESPACE PÉDAGOGIQUE</p>
        <nav class="primary-nav" aria-label="Navigation enseignant">
          <a routerLink="/teacher/dashboard" routerLinkActive="on" [routerLinkActiveOptions]="{exact:true}"><cf-icon name="dashboard"/><span class="nav-text">Vue d’ensemble</span></a>
          <a routerLink="/teacher/courses" routerLinkActive="on"><cf-icon name="book"/><span class="nav-text">Mes cours</span></a>
          <a routerLink="/teacher/assignments" routerLinkActive="on"><cf-icon name="checklist"/><span class="nav-text">Devoirs &amp; notes</span></a>
          <a routerLink="/teacher/timetable" routerLinkActive="on"><cf-icon name="calendar"/><span class="nav-text">Emploi du temps</span></a>
          <a routerLink="/teacher/attendance" routerLinkActive="on"><cf-icon name="attendance"/><span class="nav-text">Présences</span></a>
        </nav>
        <button class="more-toggle" type="button" (click)="toggleMobileMore()" [attr.aria-expanded]="mobileMoreOpen()">{{ mobileMoreOpen() ? 'Masquer les autres liens' : 'Plus de fonctionnalités' }}</button>
        <nav class="secondary-nav" [hidden]="!mobileMoreOpen()" aria-label="Autres fonctionnalités">
          <a routerLink="/teacher/messages" routerLinkActive="on"><cf-icon name="chat"/><span class="nav-text">Messages</span></a>
          <a routerLink="/teacher/notifications" routerLinkActive="on"><cf-icon name="bell"/><span class="nav-text">Notifications</span><b>{{ unread() }}</b></a>
          <a routerLink="/teacher/settings" routerLinkActive="on"><span class="nav-text">{{'nav.settings'|translate}}</span></a>
        </nav>
        <div class="bottom">
          @if (logoutError()) { <p class="logout-error" role="alert">{{ logoutError() }}</p> }
          <a routerLink="/teacher/profile" routerLinkActive="on"><cf-icon name="profile"/> Mon profil</a>
          <a routerLink="/teacher/settings" routerLinkActive="on">{{'nav.settings'|translate}}</a>
          <button type="button" (click)="logout()"><cf-icon name="logout"/> Déconnexion</button>
        </div>
      </aside>
      <main>
        <div class="mobile-brand">
          <span class="mobile-mark" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
          <span>ClassFlow<small>ESPACE ENSEIGNANT</small></span>
        </div>
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    :host{display:block;min-height:100vh;color:#182230;font-family:Onest,Arial,sans-serif}
    *{box-sizing:border-box}
    .layout{display:flex;min-height:100vh;background:#f5f7fb}
    aside{position:sticky;top:0;display:flex;width:250px;height:100vh;flex:0 0 auto;flex-direction:column;overflow-y:auto;padding:22px 14px 16px;color:#344054;background:#fff;border-right:1px solid #eaecf0}
    .brand{display:flex;align-items:center;gap:11px;padding:4px 8px 27px;color:#182230;font-size:17px;font-weight:750;letter-spacing:-.5px;text-decoration:none}
    .brand small,.mobile-brand small{display:block;margin-top:3px;color:#667085;font-size:8px;font-weight:700;letter-spacing:1.4px}
    .brand-mark,.mobile-mark{display:grid;width:34px;height:34px;flex:0 0 auto;grid-template-columns:repeat(2,1fr);gap:3px;padding:5px;border:1px solid #cfe0fb;border-radius:10px;background:#eaf2ff;transform:rotate(-6deg)}
    .brand-mark span,.mobile-mark span{border-radius:3px;background:#175cd3}
    .nav-label{margin:0 10px 10px;color:#667085;font-size:9px;font-weight:800;letter-spacing:1.4px}
    nav{display:grid;gap:4px}
    nav a,.bottom>a,.bottom button{display:flex;min-height:44px;align-items:center;gap:11px;padding:9px 11px;border:1px solid transparent;border-radius:9px;color:#475467;font-size:12px;font-weight:550;text-decoration:none;transition:color 150ms ease,background 150ms ease,border-color 150ms ease}
    nav a:hover,.bottom>a:hover,.bottom button:hover{color:#175cd3;background:#f5f8ff}
    nav a.on,.bottom>a.on{border-color:#dbe8fb;color:#174ea6;background:#edf4ff;box-shadow:inset 3px 0 #175cd3}
    nav a:focus-visible,.bottom a:focus-visible,.bottom button:focus-visible{outline:3px solid #84adff;outline-offset:2px}
    nav a .nav-text{min-width:0;flex:1;color:inherit;font-size:inherit;text-align:left}
    nav a b{margin-left:auto;padding:2px 7px;border:1px solid #dbe8fb;border-radius:20px;color:#174ea6;background:#edf4ff;font-size:9px}
    .more-toggle{display:none}.bottom{display:grid;gap:4px;margin-top:auto;padding-top:14px;border-top:1px solid #eaecf0}
    .bottom button{width:100%;border:0;background:transparent;cursor:pointer;font:inherit;text-align:left}
    .logout-error{margin:0;padding:7px;border-radius:8px;color:#ffe1e0;background:rgb(135 39 42 / 30%);font-size:10px;line-height:1.4}
    main{min-width:0;flex:1;padding:30px 34px}.mobile-brand{display:none}
    @media(max-width:760px){.layout{display:block}aside{position:static;width:auto;height:auto;overflow:visible;padding:12px 14px 10px}.brand{padding:0 4px 11px}.nav-label{display:none}nav.primary-nav{grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:0}nav.primary-nav a{min-width:0;min-height:50px;flex-direction:column;justify-content:center;gap:4px;padding:5px 3px;font-size:9px;line-height:1.15;text-align:center}nav.primary-nav a cf-icon{width:17px;height:17px}nav.primary-nav a .nav-text{overflow-wrap:anywhere;text-align:center}.more-toggle{display:block;width:100%;min-height:42px;margin:5px 0;border:1px solid #eaecf0;border-radius:9px;color:#475467;background:#fff;font:inherit;font-size:11px;font-weight:700}.secondary-nav{display:none;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}.secondary-nav:not([hidden]){display:grid}.secondary-nav a{min-height:44px;font-size:10px}.bottom{grid-template-columns:repeat(2,minmax(0,1fr));margin-top:6px;padding-top:8px}.bottom>a,.bottom button{justify-content:center;min-height:44px;padding:8px 6px;font-size:10px}main{padding:17px 14px}.mobile-brand{display:flex;align-items:center;gap:9px;margin:0 0 15px 3px;color:#182230;font-size:13px;font-weight:800}.mobile-brand small{color:#667085;font-size:7px}.mobile-mark{width:28px;height:28px;padding:4px}}
    @media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition-duration:.01ms!important}}
  `]
})
export class TeacherLayoutComponent implements OnInit {
  private readonly api = inject(TeacherApiService);
  private readonly auth = inject(AuthService);
  private readonly locale = inject(LocaleService);
  private readonly router = inject(Router);
  readonly unread = signal(0);
  readonly mobileMoreOpen = signal(false);
  readonly logoutError = signal('');

  toggleMobileMore(): void { this.mobileMoreOpen.update(open => !open); }

  ngOnInit() {
    this.locale.loadPreferences();
    this.api.unreadCount().subscribe({ next: count => this.unread.set(count.unread), error: () => this.unread.set(0) });
  }

  logout() {
    this.logoutError.set('');
    this.auth.logout().subscribe({
      next: () => void this.router.navigateByUrl('/login'),
      error: () => this.logoutError.set('Déconnexion non confirmée. Réessayez.')
    });
  }
}
