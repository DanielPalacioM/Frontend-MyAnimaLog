import { of, throwError } from 'rxjs';
import { VerifyEmailPage } from './verify-email.page';

describe('VerifyEmailPage · reenviar código', () => {
  let auth: { verifyEmail: jasmine.Spy; resendVerification: jasmine.Spy };

  const make = () => {
    const route = { snapshot: { queryParamMap: { get: () => 'ana@correo.com' } } } as any;
    const p = new VerifyEmailPage(route, { navigate: jasmine.createSpy('navigate') } as any, auth as any);
    p.ionViewWillEnter();
    return p;
  };

  beforeEach(() => {
    jasmine.clock().install();
    auth = { verifyEmail: jasmine.createSpy('verifyEmail'), resendVerification: jasmine.createSpy('resendVerification').and.returnValue(of({})) };
  });
  afterEach(() => jasmine.clock().uninstall());

  it('reenvía al correo del registro y bloquea 60 s (igual que el backend)', () => {
    const p = make();
    p.resend();
    expect(auth.resendVerification).toHaveBeenCalledWith('ana@correo.com');
    expect(p.resendMessage).toContain('código nuevo');
    expect(p.resendLeft).toBe(60);

    p.resend(); // dentro del minuto no vuelve a llamar
    expect(auth.resendVerification).toHaveBeenCalledTimes(1);

    jasmine.clock().tick(61_000);
    expect(p.resendLeft).toBe(0);
    p.resend();
    expect(auth.resendVerification).toHaveBeenCalledTimes(2);
    p.ionViewWillLeave();
  });

  it('un 429 pide esperar y bloquea; otro error deja reintentar', () => {
    const p = make();
    auth.resendVerification.and.returnValue(throwError(() => ({ status: 429 })));
    p.resend();
    expect(p.resendMessage).toContain('Espera');
    expect(p.resendLeft).toBe(60);
    p.ionViewWillLeave();

    const q = make();
    auth.resendVerification.and.returnValue(throwError(() => ({ status: 500 })));
    q.resend();
    expect(q.errorMessage).toContain('No pudimos reenviar');
    expect(q.resendLeft).toBe(0);
    expect(q.resending).toBeFalse();
  });
});
