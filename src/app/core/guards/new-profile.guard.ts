import { inject } from '@angular/core';
import { CanActivateFn, RedirectCommand, Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { AuthService } from '../auth/auth.service';
import { homeRouteFor } from '../auth/home-route';
import { SwitchableRole } from '../models';

export const newProfileGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const role = route.data['newProfileRole'] as SwitchableRole;

  return authService.ensureSession().pipe(
    map((user) => {
      if (!user) {
        return router.parseUrl('/login');
      }

      if (user.role === 'admin') {
        return new RedirectCommand(router.parseUrl('/acesso-negado'), { skipLocationChange: true });
      }

      if (authService.profiles().some((profile) => profile.role === role)) {
        return router.parseUrl(homeRouteFor(user));
      }

      return true;
    }),
  );
};
