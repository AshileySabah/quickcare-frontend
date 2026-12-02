import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { homeRouteFor } from '../../../core/auth/home-route';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { StatusPageComponent } from '../../../shared/ui/layout/status-page/status-page.component';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [StatusPageComponent, ButtonComponent],
  template: `
    <ui-status-page
      icon="search"
      heading="Página não encontrada"
      message="O endereço que você tentou abrir não existe ou mudou de lugar."
    >
      <ui-button [fullWidth]="true" (click)="goHome()">Voltar para o início</ui-button>
    </ui-status-page>
  `,
})
export class NotFoundComponent {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  protected goHome(): void {
    const user = this.authService.currentUser();
    this.router.navigateByUrl(user ? homeRouteFor(user) : '/login');
  }
}
