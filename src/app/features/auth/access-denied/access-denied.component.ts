import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AccessDeniedState } from '../../../core/auth/access-denied-state';
import { AuthService } from '../../../core/auth/auth.service';
import { homeRouteFor } from '../../../core/auth/home-route';
import { SwitchableRole, UserRole } from '../../../core/models';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ToastService } from '../../../shared/ui/feedback/toast/toast.service';
import { StatusPageComponent } from '../../../shared/ui/layout/status-page/status-page.component';

const ROLE_LABEL: Record<UserRole, string> = {
  patient: 'Paciente',
  professional: 'Profissional',
  admin: 'Administrador',
};

const AREA_MESSAGE: Record<UserRole, string> = {
  patient: 'Esta área é exclusiva de pacientes.',
  professional: 'Esta área é exclusiva de profissionais.',
  admin: 'Esta área é exclusiva da equipe de administração do QuickCare.',
};

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [StatusPageComponent, ButtonComponent],
  templateUrl: './access-denied.component.html',
})
export class AccessDeniedComponent {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);

  private readonly denied = (this.router.getCurrentNavigation()?.extras.state ?? null) as AccessDeniedState | null;

  protected readonly switching = signal(false);

  protected readonly switchTarget = computed<SwitchableRole | null>(() => {
    const current = this.authService.role();
    const roles = this.denied?.roles ?? [];
    if (!current || current === 'admin') {
      return null;
    }
    const profile = this.authService
      .profiles()
      .find((candidate) => candidate.role !== current && !candidate.banned && roles.includes(candidate.role));
    return profile?.role ?? null;
  });

  protected readonly switchLabel = computed(() => {
    const target = this.switchTarget();
    return target ? `Entrar como ${ROLE_LABEL[target]}` : '';
  });

  protected readonly title = computed(() => {
    const target = this.switchTarget();
    return target ? `Esta página é do seu perfil de ${ROLE_LABEL[target]}` : 'Esta página não é para o seu perfil';
  });

  protected readonly message = computed(() => {
    const current = this.authService.role();
    const target = this.switchTarget();
    const required = this.denied?.roles[0];
    const using = current ? ` Você está usando o perfil de ${ROLE_LABEL[current]}.` : '';

    if (target) {
      return `Você está usando o perfil de ${ROLE_LABEL[current!]}. Troque para o perfil de ${ROLE_LABEL[target]} para continuar.`;
    }
    if (required) {
      return `${AREA_MESSAGE[required]}${using}`;
    }
    return `Você não tem permissão para abrir esta página.${using}`;
  });

  protected switchProfile(): void {
    const target = this.switchTarget();
    if (!target || this.switching()) {
      return;
    }

    this.switching.set(true);
    this.authService.switchProfile(target).subscribe({
      next: () => {
        this.switching.set(false);
        this.router.navigateByUrl(this.denied?.deniedUrl ?? '/');
      },
      error: (error: Error) => {
        this.switching.set(false);
        this.toastService.error(error.message);
      },
    });
  }

  protected goHome(): void {
    const user = this.authService.currentUser();
    this.router.navigateByUrl(user ? homeRouteFor(user) : '/login');
  }
}
