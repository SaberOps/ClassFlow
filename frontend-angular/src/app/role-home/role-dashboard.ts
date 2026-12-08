import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthResponse, AuthService, homePathForRole, UserRole } from '../auth/auth.service';
import { FormsModule } from '@angular/forms';

interface AdminDashboardMetrics { students: number; teachers: number; classes: number; absenceRate: number; }
interface DashboardFiliere { id: number; name: string; classes: { id: number; name: string }[]; }

function isUserRole(value: unknown): value is UserRole {
  return value === 'ADMIN' || value === 'TEACHER' || value === 'STUDENT';
}

@Component({
  imports: [RouterLink, FormsModule, DecimalPipe],
  selector: 'app-role-dashboard',
  templateUrl: './role-dashboard.html',
  styleUrl: './role-dashboard.scss',
})
export class RoleDashboard implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly http = inject(HttpClient);
  readonly metrics = signal<AdminDashboardMetrics | null>(null);
  readonly filieres = signal<DashboardFiliere[]>([]);
  readonly selectedFiliere = signal<number | null>(null);
  readonly selectedClass = signal<number | null>(null);

  readonly requiredRole: UserRole;
  user: AuthResponse | null = null;
  notice = '';
  isLoading = true;
  isLoggingOut = false;

  constructor() {
    const routeRole = this.route.snapshot.data['role'] ?? this.route.parent?.snapshot.data['role'];
    // This shared dashboard is currently mounted only at /admin/home. Read parent route
    // data as a fallback so route grouping cannot crash the view before it renders.
    this.requiredRole = isUserRole(routeRole) ? routeRole : 'ADMIN';
  }

  ngOnInit(): void {
    const cachedUser = this.auth.cachedCurrentUser();
    if (cachedUser) {
      this.showUser(cachedUser);
      return;
    }

    this.auth.currentUser().subscribe({
      next: (user) => this.showUser(user),
      error: (error: unknown) => {
        this.isLoading = false;
        if (error instanceof HttpErrorResponse && error.status === 401) {
          void this.router.navigateByUrl('/login');
          return;
        }
        this.notice = 'Impossible de charger votre session. Réessayez.';
      },
    });
  }

  private showUser(user: AuthResponse): void {
    this.isLoading = false;
    if (user.role !== this.requiredRole) {
      void this.router.navigateByUrl(homePathForRole(user.role), { replaceUrl: true });
      return;
    }
    this.user = user;
    if (this.requiredRole === 'ADMIN') {
      this.http.get<DashboardFiliere[]>('/api/admin/filieres').subscribe({ next: rows => this.filieres.set(rows) });
      this.loadMetrics();
    }
  }

  loadMetrics(): void {
    let params = new HttpParams();
    if (this.selectedClass() != null) params = params.set('classId', this.selectedClass()!);
    else if (this.selectedFiliere() != null) params = params.set('filiereId', this.selectedFiliere()!);
    this.http.get<AdminDashboardMetrics>('/api/admin/analytics/dashboard', { params }).subscribe({
      next: value => this.metrics.set(value), error: () => this.notice = 'Les indicateurs administratifs sont indisponibles.'
    });
  }

  get filteredClasses(): { id: number; name: string }[] {
    return this.filieres().filter(f => this.selectedFiliere() == null || f.id === this.selectedFiliere())
      .flatMap(f => f.classes.map(c => ({ id: c.id, name: `${f.name} · ${c.name}` })));
  }

  logout(): void {
    if (this.isLoggingOut) {
      return;
    }

    this.isLoggingOut = true;
    this.auth.logout().subscribe({
      next: () => void this.router.navigateByUrl('/login'),
      error: () => {
        this.isLoggingOut = false;
        this.notice = 'La déconnexion a échoué. Réessayez.';
      },
    });
  }
}
