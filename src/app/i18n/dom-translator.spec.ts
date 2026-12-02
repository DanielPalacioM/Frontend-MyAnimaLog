import { translateText } from './dom-translator';

describe('dom-translator', () => {
  it('traduce textos exactos y conserva los espacios de los extremos', () => {
    expect(translateText('  Para hoy ')).toBe('  For today ');
    expect(translateText('Registrar desparasitación')).toBe('Record deworming');
  });
  it('traduce fechas cortas de es-ES', () => {
    expect(translateText('2 dic 2026')).toBe('Dec 2, 2026');
    expect(translateText('2 dic 2026')).toContain('Dec');
  });
  it('si no hay traducción deja el español', () => {
    expect(translateText('Texto inventado sin traducción')).toBe('Texto inventado sin traducción');
    expect(translateText('12')).toBe('12');
  });
  it('traduce plurales y edades', () => {
    expect(translateText('3 años')).toBe('3 years');
    expect(translateText('1 mes')).toBe('1 month');
  });
});
