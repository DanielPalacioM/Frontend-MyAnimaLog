import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { environment } from 'src/environments/environment';
import { AuthService } from '../services/authServices/auth';
import { AuthInterceptor } from './auth.interceptors';

describe('AuthInterceptor · la sesión se conserva salvo que el servidor la rechace', () => {
  let http: HttpClient;
  let ctrl: HttpTestingController;
  let auth: AuthService;
  let cleared: jasmine.Spy;

  beforeEach(() => {
    localStorage.clear();
    // Token que vence en 5 s (hay que renovarlo antes de pedir) y un refresh token guardado.
    localStorage.setItem('token', 'viejo');
    localStorage.setItem('refreshToken', 'r1');
    localStorage.setItem('tokenExpiresAt', String(Date.now() + 5000));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
      ],
    });
    http = TestBed.inject(HttpClient);
    ctrl = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
    cleared = spyOn(auth, 'clearSession').and.stub();
  });
  afterEach(() => { ctrl.verify(); localStorage.clear(); });

  const refreshUrl = `${environment.apiUrl}/auth/refresh`;

  it('renueva el token por su cuenta y sigue sin pedir login', () => {
    let body: unknown;
    http.get(`${environment.apiUrl}/pets/me`).subscribe(b => (body = b));
    ctrl.expectOne(refreshUrl).flush({ token: 'nuevo', refreshToken: 'r2', expiresIn: 3600 });
    const req = ctrl.expectOne(`${environment.apiUrl}/pets/me`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer nuevo');
    req.flush([]);
    expect(body).toEqual([]);
    expect(cleared).not.toHaveBeenCalled();
    expect(localStorage.getItem('refreshToken')).toBe('r2');
  });

  it('sin red al renovar NO cierra la sesión', () => {
    let failed = false;
    http.get(`${environment.apiUrl}/pets/me`).subscribe({ error: () => (failed = true) });
    ctrl.expectOne(refreshUrl).error(new ProgressEvent('error'), { status: 0 });
    expect(failed).toBeTrue();
    expect(cleared).not.toHaveBeenCalled();
    expect(localStorage.getItem('refreshToken')).toBe('r1');
  });

  it('con el servidor caído (503) al renovar NO cierra la sesión', () => {
    http.get(`${environment.apiUrl}/pets/me`).subscribe({ error: () => undefined });
    ctrl.expectOne(refreshUrl).flush({}, { status: 503, statusText: 'Service Unavailable' });
    expect(cleared).not.toHaveBeenCalled();
  });

  it('si el servidor rechaza el refresh token (401) sí cierra la sesión', () => {
    http.get(`${environment.apiUrl}/pets/me`).subscribe({ error: () => undefined });
    ctrl.expectOne(refreshUrl).flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(cleared).toHaveBeenCalledTimes(1);
  });
});
