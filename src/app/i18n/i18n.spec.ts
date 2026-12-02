import { readLang, translate } from './i18n';

describe('idioma', () => {
  const store = (v: string | null) => ({ getItem: () => v });

  it('español por defecto, con cualquier valor guardado raro o sin nada', () => {
    expect(readLang(store(null))).toBe('es');
    expect(readLang(store('es'))).toBe('es');
    expect(readLang(store('fr'))).toBe('es');
    expect(readLang({ getItem: () => { throw new Error('sin almacenamiento'); } })).toBe('es');
  });

  it('solo el inglés se elige a propósito', () => {
    expect(readLang(store('en'))).toBe('en');
  });

  it('en español el texto queda igual; en inglés se traduce lo que está en el diccionario y el resto queda en español', () => {
    expect(translate('Iniciar sesión', 'es')).toBe('Iniciar sesión');
    expect(translate('Iniciar sesión', 'en')).toBe('Sign in');
    expect(translate('Compartidos', 'en')).toBe('Shared');
    expect(translate('Un texto sin traducción', 'en')).toBe('Un texto sin traducción');
  });
});
