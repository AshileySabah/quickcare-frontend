import { Component, computed, inject, input } from '@angular/core';
import { AuthService } from '../../../../core/auth/auth.service';
import { homeRouteFor } from '../../../../core/auth/home-route';
import { User } from '../../../../core/models';
import { IconComponent, IconName } from '../../icon/icon.component';
import { AppShellComponent, ShellNavItem } from '../app-shell/app-shell.component';

interface StatusPageShell {
  homeLink: string;
  brandLabel: string;
  navLabel: string;
  profileLink: string | null;
  documentsLink: string | null;
  securityLink: string | null;
}

function shellFor(user: User | null): StatusPageShell {
  if (!user) {
    return { homeLink: '/', brandLabel: 'QuickCare', navLabel: 'Navegação', profileLink: null, documentsLink: null, securityLink: null };
  }
  if (user.role === 'admin') {
    return {
      homeLink: '/admin',
      brandLabel: 'QuickCare Admin',
      navLabel: 'Navegação do admin',
      profileLink: null,
      documentsLink: null,
      securityLink: null,
    };
  }
  const base = `/${user.role}`;
  return {
    homeLink: homeRouteFor(user),
    brandLabel: 'QuickCare',
    navLabel: user.role === 'patient' ? 'Navegação do paciente' : 'Navegação do profissional',
    profileLink: `${base}/perfil`,
    documentsLink: `${base}/documentos`,
    securityLink: `${base}/seguranca`,
  };
}

@Component({
  selector: 'ui-status-page',
  standalone: true,
  imports: [AppShellComponent, IconComponent],
  templateUrl: './status-page.component.html',
  styleUrl: './status-page.component.scss',
})
export class StatusPageComponent {
  private readonly authService = inject(AuthService);

  icon = input.required<IconName>();
  heading = input.required<string>();
  message = input.required<string>();

  protected readonly navItems: ShellNavItem[] = [];
  protected readonly shell = computed(() => shellFor(this.authService.currentUser()));
}
