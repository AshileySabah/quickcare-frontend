import { Component, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Navigation, Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AccessDeniedState } from '../../../core/auth/access-denied-state';
import { AuthService } from '../../../core/auth/auth.service';
import { ProfileSummary, User, UserRole } from '../../../core/models';
import { ToastService } from '../../../shared/ui/feedback/toast/toast.service';
import { StatusPageComponent } from '../../../shared/ui/layout/status-page/status-page.component';
import { AccessDeniedComponent } from './access-denied.component';

@Component({
  selector: 'ui-status-page',
  standalone: true,
  template: `<h1>{{ heading() }}</h1><p>{{ message() }}</p><ng-content></ng-content>`,
})
class StatusPageStubComponent {
  icon = input('');
  heading = input('');
  message = input('');
}

interface Scenario {
  role: UserRole;
  profiles: ProfileSummary[];
  denied: AccessDeniedState | null;
}

function profile(role: ProfileSummary['role'], banned = false): ProfileSummary {
  return { role, banned, validationStatus: 'aprovado' };
}

describe('AccessDeniedComponent', () => {
  let router: Router;
  let switchProfile: jasmine.Spy;
  let navigateByUrl: jasmine.Spy;

  function render({ role, profiles, denied }: Scenario): HTMLElement {
    const user = { role, validationStatus: 'aprovado' } as User;
    switchProfile = jasmine.createSpy('switchProfile').and.returnValue(of({ ...user, role: 'professional' }));

    TestBed.configureTestingModule({
      imports: [AccessDeniedComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            role: signal(role),
            profiles: signal(profiles),
            currentUser: signal(user),
            switchProfile,
          },
        },
        { provide: ToastService, useValue: { error: jasmine.createSpy('error') } },
      ],
    });
    TestBed.overrideComponent(AccessDeniedComponent, {
      remove: { imports: [StatusPageComponent] },
      add: { imports: [StatusPageStubComponent] },
    });

    router = TestBed.inject(Router);
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: denied ?? undefined } } as unknown as Navigation);
    navigateByUrl = spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true));

    const fixture = TestBed.createComponent(AccessDeniedComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function buttons(element: HTMLElement): HTMLElement[] {
    return Array.from(element.querySelectorAll<HTMLElement>('ui-button'));
  }

  it('quem tem o perfil da rota pode trocar de perfil e seguir para a página que tentou abrir', () => {
    const element = render({
      role: 'patient',
      profiles: [profile('patient'), profile('professional')],
      denied: { deniedUrl: '/professional/propostas', roles: ['professional'] },
    });

    expect(element.querySelector('h1')!.textContent).toBe('Esta página é do seu perfil de Profissional');
    expect(buttons(element).map((button) => button.textContent!.trim())).toEqual([
      'Entrar como Profissional',
      'Voltar para o início',
    ]);

    buttons(element)[0].click();

    expect(switchProfile).toHaveBeenCalledWith('professional');
    expect(navigateByUrl).toHaveBeenCalledWith('/professional/propostas');
  });

  it('paciente na área de admin vê a mensagem amigável e volta para o próprio início', () => {
    const element = render({
      role: 'patient',
      profiles: [profile('patient')],
      denied: { deniedUrl: '/admin', roles: ['admin'] },
    });

    expect(element.querySelector('h1')!.textContent).toBe('Esta página não é para o seu perfil');
    expect(element.querySelector('p')!.textContent).toBe(
      'Esta área é exclusiva da equipe de administração do QuickCare. Você está usando o perfil de Paciente.',
    );
    expect(buttons(element).map((button) => button.textContent!.trim())).toEqual(['Voltar para o início']);

    buttons(element)[0].click();

    expect(navigateByUrl).toHaveBeenCalledWith('/patient');
    expect(switchProfile).not.toHaveBeenCalled();
  });

  it('não oferece a troca para um perfil banido', () => {
    const element = render({
      role: 'patient',
      profiles: [profile('patient'), profile('professional', true)],
      denied: { deniedUrl: '/professional', roles: ['professional'] },
    });

    expect(element.querySelector('p')!.textContent).toBe(
      'Esta área é exclusiva de profissionais. Você está usando o perfil de Paciente.',
    );
    expect(buttons(element).map((button) => button.textContent!.trim())).toEqual(['Voltar para o início']);
  });

  it('sem saber a página tentada mostra a mensagem genérica', () => {
    const element = render({ role: 'admin', profiles: [], denied: null });

    expect(element.querySelector('p')!.textContent).toBe(
      'Você não tem permissão para abrir esta página. Você está usando o perfil de Administrador.',
    );

    buttons(element)[0].click();

    expect(navigateByUrl).toHaveBeenCalledWith('/admin');
  });
});
