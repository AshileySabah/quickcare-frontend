import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RedirectCommand, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { Observable, of } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { User, UserRole } from '../models';
import { roleGuard } from './role.guard';

describe('roleGuard', () => {
  let currentUser: User | null;

  beforeEach(() => {
    currentUser = null;
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: { ensureSession: () => of(currentUser) } }],
    });
  });

  function runGuard(roles: UserRole[], url: string): unknown {
    const route = { data: { roles } } as unknown as ActivatedRouteSnapshot;
    const state = { url } as RouterStateSnapshot;
    let result: unknown;
    TestBed.runInInjectionContext(() =>
      (roleGuard(route, state) as Observable<unknown>).subscribe((value) => (result = value)),
    );
    return result;
  }

  it('sem sessão manda para o login', () => {
    const result = runGuard(['admin'], '/admin');

    expect(result instanceof UrlTree).toBeTrue();
    expect((result as UrlTree).toString()).toBe('/login');
  });

  it('libera quem tem o perfil da rota', () => {
    currentUser = { role: 'admin' } as User;

    expect(runGuard(['admin'], '/admin')).toBeTrue();
  });

  it('mostra o acesso negado sem trocar a URL e informa a página e o perfil exigido', () => {
    currentUser = { role: 'patient' } as User;

    const result = runGuard(['admin'], '/admin/denuncias');

    expect(result instanceof RedirectCommand).toBeTrue();
    const command = result as RedirectCommand;
    expect(command.redirectTo.toString()).toBe('/acesso-negado');
    expect(command.navigationBehaviorOptions?.skipLocationChange).toBeTrue();
    expect(command.navigationBehaviorOptions?.state).toEqual({ deniedUrl: '/admin/denuncias', roles: ['admin'] });
  });
});
