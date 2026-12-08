import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, switchMap, tap } from 'rxjs';

export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT';

export interface AuthResponse {
  email: string;
  role: UserRole;
  mustChangePassword?: boolean;
  twoFactorRequired?: boolean;
}

export function homePathForRole(role: UserRole): string {
  if (role === 'STUDENT') return '/student/dashboard';
  return role === 'TEACHER' ? '/teacher/dashboard' : '/admin/home';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private currentUserValue: AuthResponse | null = null;

  login(email: string, password: string, twoFactorCode?: string): Observable<AuthResponse> {
    this.clearOfflineCache();
    return this.loadCsrfToken().pipe(
      switchMap(() => this.http.post<AuthResponse>('/api/auth/login', { email, password, twoFactorCode })),
    );
  }

  currentUser(): Observable<AuthResponse> {
    return this.http.get<AuthResponse>('/api/auth/me');
  }

  rememberCurrentUser(user: AuthResponse): void {
    this.currentUserValue = user;
  }

  cachedCurrentUser(): AuthResponse | null {
    return this.currentUserValue;
  }

  logout(): Observable<void> {
    return this.loadCsrfToken().pipe(
      switchMap(() => this.http.post<void>('/api/auth/logout', {})),
      tap(() => { this.currentUserValue = null; this.clearOfflineCache(); }),
    );
  }

  private loadCsrfToken(): Observable<unknown> {
    return this.http.get<unknown>('/api/auth/csrf');
  }

  private clearOfflineCache(): void {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.controller?.postMessage('CLEAR_OFFLINE_DATA');
    }
  }
}
