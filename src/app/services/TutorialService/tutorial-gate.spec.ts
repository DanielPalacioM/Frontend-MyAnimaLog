import { NEW_ACCOUNT_DAYS, TutorialService, isNewAccount } from './tutorial';

describe('tutorial · solo para cuentas recién registradas', () => {
  const day = 86_400_000;
  const now = Date.parse('2026-12-02T12:00:00Z');

  it('es nueva la cuenta creada hace menos de 7 días; una vieja, inválida o vacía no', () => {
    expect(isNewAccount('2026-12-01T10:00:00Z', now)).toBeTrue();
    expect(isNewAccount(new Date(now - (NEW_ACCOUNT_DAYS - 1) * day).toISOString(), now)).toBeTrue();
    expect(isNewAccount(new Date(now - (NEW_ACCOUNT_DAYS + 1) * day).toISOString(), now)).toBeFalse();
    expect(isNewAccount('2026-07-24T00:40:07.765466', now)).toBeFalse();
    expect(isNewAccount('no es una fecha', now)).toBeFalse();
    expect(isNewAccount(null, now)).toBeFalse();
    expect(isNewAccount(undefined, now)).toBeFalse();
  });

  describe('TutorialService', () => {
    let svc: TutorialService;
    beforeEach(() => { localStorage.clear(); localStorage.setItem('userId', 'u1'); svc = new TutorialService(); });
    afterEach(() => localStorage.clear());

    it('una cuenta de siempre (o sin perfil cargado) no recibe el tutorial', () => {
      expect(svc.shouldShow('home-general')).toBeFalse();
      svc.rememberAccount('2026-07-24T00:40:07');
      expect(svc.shouldShow('home-general')).toBeFalse();
    });

    it('una cuenta nueva lo recibe hasta que lo ve', () => {
      svc.rememberAccount(new Date().toISOString());
      expect(svc.shouldShow('home-general')).toBeTrue();
      svc.markSeen('home-general');
      expect(svc.shouldShow('home-general')).toBeFalse();
      expect(svc.shouldShow('pet-profile')).toBeTrue();
    });

    it('cada usuario del mismo teléfono tiene lo suyo', () => {
      svc.rememberAccount(new Date().toISOString());
      localStorage.setItem('userId', 'u2');
      expect(svc.shouldShow('home-general')).toBeFalse();
    });

    it('"volver a ver las guías" lo reactiva aunque la cuenta sea vieja', () => {
      svc.rememberAccount('2026-07-24T00:40:07');
      svc.markSeen('calendar');
      svc.resetSections();
      expect(svc.shouldShow('calendar')).toBeTrue();
    });
  });
});
