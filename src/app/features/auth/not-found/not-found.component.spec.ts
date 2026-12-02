import { Component, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { User } from '../../../core/models';
import { StatusPageComponent } from '../../../shared/ui/layout/status-page/status-page.component';
import { NotFoundComponent } from './not-found.component';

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

describe('NotFoundComponent', () => {
  it('mostra que a página não existe e volta para o início do perfil em uso', () => {
    const user = { role: 'professional', validationStatus: 'pendente' } as User;
    TestBed.configureTestingModule({
      imports: [NotFoundComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: { currentUser: signal(user) } }],
    });
    TestBed.overrideComponent(NotFoundComponent, {
      remove: { imports: [StatusPageComponent] },
      add: { imports: [StatusPageStubComponent] },
    });
    const navigateByUrl = spyOn(TestBed.inject(Router), 'navigateByUrl').and.returnValue(Promise.resolve(true));

    const fixture = TestBed.createComponent(NotFoundComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')!.textContent).toBe('Página não encontrada');

    element.querySelector<HTMLElement>('ui-button')!.click();

    expect(navigateByUrl).toHaveBeenCalledWith('/professional/aguardando-validacao');
  });
});
