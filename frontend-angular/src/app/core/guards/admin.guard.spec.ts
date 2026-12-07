import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { firstValueFrom, Observable, of } from 'rxjs';

import { AuthService, AuthResponse } from '../../auth/auth.service';
import { adminGuard } from './admin.guard';

describe('adminGuard', () => {
  function setCurrentUser(user: AuthResponse, tree: UrlTree) {
    const currentUser = jasmine.createSpy().and.returnValue(of(user));
    const createUrlTree = jasmine.createSpy().and.returnValue(tree);
    TestBed.configureTestingModule({ providers: [
      { provide: AuthService, useValue: { currentUser } },
      { provide: Router, useValue: { createUrlTree } },
    ] });
    return createUrlTree;
  }

  it('allows administrators', async () => {
    const createUrlTree = setCurrentUser({ email: 'admin@test', role: 'ADMIN' }, {} as UrlTree);
    const result = await firstValueFrom(TestBed.runInInjectionContext(() => adminGuard(
      {} as ActivatedRouteSnapshot, {} as RouterStateSnapshot,
    )) as Observable<boolean | UrlTree>);

    expect(result).toBeTrue();
    expect(createUrlTree).not.toHaveBeenCalled();
  });

  it('redirects teachers and students to their own workspace', async () => {
    for (const [role, path] of [['TEACHER', '/teacher/dashboard'], ['STUDENT', '/student/dashboard']] as const) {
      const tree = {} as UrlTree;
      const createUrlTree = setCurrentUser({ email: `${role.toLowerCase()}@test`, role }, tree);
      const result = await firstValueFrom(TestBed.runInInjectionContext(() => adminGuard(
        {} as ActivatedRouteSnapshot, {} as RouterStateSnapshot,
      )) as Observable<boolean | UrlTree>);

      expect(result).toBe(tree);
      expect(createUrlTree).toHaveBeenCalledWith([path]);
      TestBed.resetTestingModule();
    }
  });
});
