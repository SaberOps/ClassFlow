import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss',
})
export class AdminLayoutComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly menuOpen = signal(false);
  readonly logoutError = signal('');
  readonly loggingOut = signal(false);

  readonly navigation = [
    { path: '/admin/home', label: 'Vue d’ensemble', icon: '⌂' },
    { path: '/admin/courses', label: 'Catalogue des cours', icon: '▤' },
    { path: '/admin/filieres', label: 'Filières et classes', icon: '⌘' },
    { path: '/admin/users', label: 'Comptes utilisateurs', icon: '♙' },
    { path: '/admin/request-documents', label: 'Documents administratifs', icon: '▧' },
    { path: '/admin/announcements', label: 'Annonces', icon: '▱' },
    { path: '/admin/timetable', label: 'Emploi du temps', icon: '▦' },
  ];

  pageTitle(): string {
    const path = this.router.url.split('?')[0];
    if (path.startsWith('/admin/courses')) return 'Catalogue des cours';
    if (path.startsWith('/admin/filieres')) return 'Filières et classes';
    if (path.startsWith('/admin/users')) return 'Comptes utilisateurs';
    if (path.startsWith('/admin/request-documents')) return 'Documents administratifs';
    if (path.startsWith('/admin/announcements')) return 'Annonces';
    if (path.startsWith('/admin/timetable')) return 'Emploi du temps';
    return 'Vue d’ensemble';
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  toggleMenu(): void {
    this.menuOpen.update(open => !open);
  }

  logout(): void {
    if (this.loggingOut()) return;

    this.logoutError.set('');
    this.loggingOut.set(true);
    this.auth.logout().subscribe({
      next: () => void this.router.navigateByUrl('/login'),
      error: () => {
        this.loggingOut.set(false);
        this.logoutError.set('La déconnexion a échoué. Réessayez.');
      },
    });
  }
}
