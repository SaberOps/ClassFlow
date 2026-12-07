import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of, tap } from 'rxjs';
import { AuthService, homePathForRole } from '../../auth/auth.service';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.currentUser().pipe(
    tap(user => auth.rememberCurrentUser(user)),
    map(user => user.role === 'ADMIN' ? true : router.createUrlTree([homePathForRole(user.role)])),
    catchError(() => of(router.createUrlTree(['/login']))),
  );
};
