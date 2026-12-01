import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ClaimPage } from './claim.page';
import { claimErrorText, extractClaimToken, parseClaimError, petNoun } from 'src/app/shared/utils/claim.util';

const TOKEN = 'pRkX92f1QvZ8hM3n7bWJYs6TdLcGkA4oFe0uN1iV5xQ'; // 43 caracteres, como el del backend

describe('claim.util', () => {
  it('saca el token del enlace completo, de una ruta o solo', () => {
    expect(extractClaimToken(TOKEN)).toBe(TOKEN);
    expect(extractClaimToken(`https://app.example/claim/${TOKEN}`)).toBe(TOKEN);
    expect(extractClaimToken(`/claim/${TOKEN}`)).toBe(TOKEN);
    expect(extractClaimToken(`  https://app.example/claim/${TOKEN}?x=1  `)).toBe(TOKEN);
  });

  it('rechaza lo que no parece un token', () => {
    expect(extractClaimToken('')).toBeNull();
    expect(extractClaimToken(null)).toBeNull();
    expect(extractClaimToken('corto')).toBeNull();
    expect(extractClaimToken('https://app.example/claim/')).toBeNull();
    expect(extractClaimToken('con espacios y mucho texto que no es un token')).toBeNull();
  });

  it('un solo mensaje para token inexistente, vencido o usado', () => {
    const e = parseClaimError({ status: 404, error: { code: 'CLAIM_TOKEN_INVALID' } });
    expect(e.code).toBe('CLAIM_TOKEN_INVALID');
    expect(claimErrorText(e).title).toContain('ya no es válido');
    expect(claimErrorText(e).detail).toContain('nuevo');
    expect(parseClaimError({ status: 404 }).code).toBe('CLAIM_TOKEN_INVALID');
    expect(parseClaimError({ status: 401 }).code).toBe('UNAUTHENTICATED');
    expect(parseClaimError({ status: 0 }).code).toBe('NETWORK');
    expect(parseClaimError({ status: 500 }).code).toBe('UNKNOWN');
  });

  it('petNoun', () => {
    expect(petNoun('Perro')).toBe('tu perro');
    expect(petNoun('')).toBe('tu mascota');
  });
});

describe('ClaimPage', () => {
  let claims: { preview: jasmine.Spy; accept: jasmine.Spy };
  let router: { navigate: jasmine.Spy };

  const make = (token: string | null = TOKEN) => {
    const route = { snapshot: { paramMap: { get: () => token } } } as unknown as ActivatedRoute;
    const p = new ClaimPage(route, router as unknown as Router, claims as any);
    p.ngOnInit();
    return p;
  };

  beforeEach(() => {
    claims = {
      preview: jasmine.createSpy('preview').and.returnValue(of({ petName: 'Luna', species: 'Perro', veterinaryName: 'Clínica Patitas' })),
      accept: jasmine.createSpy('accept').and.returnValue(of({ petId: 'p1', petName: 'Luna', claimStatus: 'CLAIMED' })),
    };
    router = { navigate: jasmine.createSpy('navigate') };
  });

  it('carga la vista previa con el token del enlace', () => {
    const p = make();
    expect(claims.preview).toHaveBeenCalledWith(TOKEN);
    expect(p.step).toBe('ready');
    expect(p.petName).toBe('Luna');
  });

  it('un enlace que no parece token ni llama al backend', () => {
    const p = make('xx');
    expect(claims.preview).not.toHaveBeenCalled();
    expect(p.step).toBe('invalid');
  });

  it('un token que el backend rechaza muestra el mensaje genérico', () => {
    claims.preview.and.returnValue(throwError(() => ({ code: 'CLAIM_TOKEN_INVALID', status: 404 })));
    const p = make();
    expect(p.step).toBe('invalid');
    expect(p.error?.detail).toContain('Pídele a la clínica');
  });

  it('no se puede reclamar sin confirmar el aviso de datos personales', () => {
    const p = make();
    p.accept();
    expect(claims.accept).not.toHaveBeenCalled();
    p.agreed = true;
    p.accept();
    expect(claims.accept).toHaveBeenCalledWith(TOKEN);
    expect(p.step).toBe('done');
    p.goPet();
    expect(router.navigate).toHaveBeenCalledWith(['/pet-profile', 'p1']);
  });

  it('si falla la red al aceptar, deja reintentar; si el token ya no sirve, cierra el flujo', () => {
    const p = make();
    p.agreed = true;
    claims.accept.and.returnValue(throwError(() => ({ code: 'NETWORK', status: 0 })));
    p.accept();
    expect(p.step).toBe('ready');
    expect(p.error?.title).toContain('conectar');
    expect(p.busy).toBeFalse();

    claims.accept.and.returnValue(throwError(() => ({ code: 'CLAIM_TOKEN_INVALID', status: 404 })));
    p.accept();
    expect(p.step).toBe('invalid');
  });
});
