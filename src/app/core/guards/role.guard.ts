import { inject } from '@angular/core';
import { CanActivateFn, RedirectCommand, Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { AccessDeniedState } from '../auth/access-denied-state';
import { AuthService } from '../auth/auth.service';
import { UserRole } from '../models';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const allowedRoles = route.data['roles'] as UserRole[] | undefined;

  return authService.ensureSession().pipe(
    map((user) => {
      if (!user) {
        return router.parseUrl('/login');
      }

      if (allowedRoles && !allowedRoles.includes(user.role)) {
        const denied: AccessDeniedState = { deniedUrl: state.url, roles: allowedRoles };
        return new RedirectCommand(router.parseUrl('/acesso-negado'), { skipLocationChange: true, state: denied });
      }

      return true;
    }),
  );
};
