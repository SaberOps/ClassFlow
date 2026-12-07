import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { firstValueFrom, Observable, of } from 'rxjs';

import { AuthService, AuthResponse } from '../../auth/auth.service';
import { studentGuard } from './student.guard';

describe('studentGuard', () => {
  let currentUser: jasmine.Spy;
  let createUrlTree: jasmine.Spy;

  beforeEach(() => {
    currentUser = jasmine.createSpy('currentUser');
    createUrlTree = jasmine.createSpy('createUrlTree').and.returnValue('redirect');
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { currentUser } },
        { provide: Router, useValue: { createUrlTree } },
      ],
    });
  });

  async function runGuard(user: AuthResponse, url: string): Promise<boolean | UrlTree | string> {
    currentUser.and.returnValue(of(user));
    const result = TestBed.runInInjectionContext(() =>
      studentGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
    );
    return firstValueFrom(result as Observable<boolean | UrlTree>);
  }

  it('forces temporary-password students onto the password-change route', async () => {
    await runGuard({ email: 'student@classflow.test', role: 'STUDENT', mustChangePassword: true }, '/student/courses');

    expect(createUrlTree).toHaveBeenCalledWith(['/student/change-password']);
  });

  it('allows the password-change route while the change is required', async () => {
    const result = await runGuard(
      { email: 'student@classflow.test', role: 'STUDENT', mustChangePassword: true },
      '/student/change-password',
    );

    expect(result).toBe(true);
  });

  it('returns students who already changed their password to the dashboard', async () => {
    await runGuard({ email: 'student@classflow.test', role: 'STUDENT', mustChangePassword: false }, '/student/change-password');

    expect(createUrlTree).toHaveBeenCalledWith(['/student/dashboard']);
  });

  it('redirects a teacher away from student routes to their own workspace', async () => {
    await runGuard({ email: 'teacher@classflow.test', role: 'TEACHER', mustChangePassword: false }, '/student/courses');

    expect(createUrlTree).toHaveBeenCalledWith(['/teacher/dashboard']);
  });
});
