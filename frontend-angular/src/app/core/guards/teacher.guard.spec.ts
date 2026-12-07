import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { firstValueFrom, Observable, of } from 'rxjs';

import { AuthService, AuthResponse } from '../../auth/auth.service';
import { teacherGuard } from './teacher.guard';

describe('teacherGuard', () => {
  async function runGuard(user: AuthResponse, url: string): Promise<boolean | UrlTree | string> {
    const currentUser = jasmine.createSpy().and.returnValue(of(user));
    const createUrlTree = jasmine.createSpy().and.returnValue('redirect');
    TestBed.configureTestingModule({ providers: [
      { provide: AuthService, useValue: { currentUser } },
      { provide: Router, useValue: { createUrlTree } },
    ] });
    const result = TestBed.runInInjectionContext(() => teacherGuard(
      {} as ActivatedRouteSnapshot,
      { url } as RouterStateSnapshot,
    ));
    const value = await firstValueFrom(result as Observable<boolean | UrlTree>);
    if (user.role !== 'TEACHER') {
      expect(createUrlTree).toHaveBeenCalledWith([user.role === 'ADMIN' ? '/admin/home' : '/student/dashboard']);
    }
    TestBed.resetTestingModule();
    return value;
  }

  it('redirects non-teachers to their own role workspace', async () => {
    await runGuard({ email: 'admin@test', role: 'ADMIN' }, '/teacher/courses');
    await runGuard({ email: 'student@test', role: 'STUDENT' }, '/teacher/courses');
  });

  it('forces temporary-password teachers through the password-change route', async () => {
    const result = await runGuard(
      { email: 'teacher@test', role: 'TEACHER', mustChangePassword: true },
      '/teacher/courses',
    );
    expect(result).toBe('redirect');
  });
});
