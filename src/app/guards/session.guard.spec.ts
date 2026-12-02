import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { AuthService } from '../services/authServices/auth';
import { authGuard, guestGuard } from './session.guard';

describe('guardas de sesión', () => {
  let session = false;
  let router: Router;
  const run = (g: typeof authGuard) => TestBed.runInInjectionContext(() => g({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));

  beforeEach(() => {
    session = false;
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: AuthService, useValue: { hasSession: () => session } }] });
    router = TestBed.inject(Router);
  });

  it('sin sesión: las pantallas privadas mandan al login y el login se muestra', () => {
    expect(router.serializeUrl(run(authGuard) as UrlTree)).toBe('/login');
    expect(run(guestGuard)).toBeTrue();
  });

  it('con sesión guardada: entra directo y no vuelve a ver el login', () => {
    session = true;
    expect(run(authGuard)).toBeTrue();
    expect(router.serializeUrl(run(guestGuard) as UrlTree)).toBe('/home');
  });
});

describe('AuthService · sesión guardada', () => {
  beforeEach(() => { localStorage.clear(); });
  afterEach(() => { localStorage.clear(); });

  const svc = () => { TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] }); return TestBed.inject(AuthService); };

  it('hay sesión con token o con solo el refresh token (el token vencido se renueva solo)', () => {
    const a = svc();
    expect(a.hasSession()).toBeFalse();
    localStorage.setItem('refreshToken', 'r');
    expect(a.hasSession()).toBeTrue();
    localStorage.removeItem('refreshToken');
    localStorage.setItem('token', 't');
    expect(a.hasSession()).toBeTrue();
  });

  it('solo se cierra la sesión si el servidor rechaza el refresh; sin red o con 5xx se conserva', () => {
    expect(AuthService.isRefreshRejected({ status: 401 })).toBeTrue();
    expect(AuthService.isRefreshRejected({ status: 400 })).toBeTrue();
    expect(AuthService.isRefreshRejected({ status: 403 })).toBeTrue();
    expect(AuthService.isRefreshRejected({ status: 0 })).toBeFalse();
    expect(AuthService.isRefreshRejected({ status: 503 })).toBeFalse();
    expect(AuthService.isRefreshRejected({ status: 500 })).toBeFalse();
    expect(AuthService.isRefreshRejected(new Error('No hay refresh token'))).toBeFalse();
  });
});
