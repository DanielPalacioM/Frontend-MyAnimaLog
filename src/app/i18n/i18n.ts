import { Injectable, NgModule, Pipe, PipeTransform } from '@angular/core';
import { EN } from './en';
import { EN_APP } from './en-app';
import { startDomTranslator } from './dom-translator';

/**
 * Idioma de la app. **Español por defecto**; el inglés es una opción en Perfil → Idioma.
 * Los textos se escriben en español en las plantillas y, si el idioma es inglés, `t` busca su traducción en `EN`
 * (si no la hay, queda el español). Cambiar de idioma recarga la app, así que no hace falta que los pipes sean impuros.
 */
export type Lang = 'es' | 'en';
export const LANG_KEY = 'language';
const ALL: Record<string, string> = { ...EN_APP, ...EN };

/** Lee el idioma guardado; cualquier valor raro (o ninguno) es español. */
export function readLang(storage: Pick<Storage, 'getItem'> = localStorage): Lang {
  try {
    return storage.getItem(LANG_KEY) === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

/** Traduce un texto escrito en español. Sin traducción devuelve el mismo texto. */
export function translate(text: string, lang: Lang, dict: Record<string, string> = ALL): string {
  return lang === 'en' ? dict[text] ?? text : text;
}

@Injectable({ providedIn: 'root' })
export class I18nService {
  lang: Lang = readLang();

  constructor() {
    this.apply();
    if (this.lang === 'en') startDomTranslator();
  }

  t(text: string): string {
    return translate(text, this.lang);
  }

  /** Guarda el idioma y recarga para que toda la app lo use. */
  set(lang: Lang, reload = true): void {
    if (lang === this.lang) return;
    this.lang = lang;
    try { localStorage.setItem(LANG_KEY, lang); } catch { /* sin almacenamiento */ }
    this.apply();
    if (reload) setTimeout(() => location.reload(), 150);
  }

  private apply(): void {
    try { document.documentElement.lang = this.lang; } catch { /* sin documento */ }
  }
}

@Pipe({ name: 't', standalone: false })
export class TPipe implements PipeTransform {
  constructor(private i18n: I18nService) {}
  transform(text: string | null | undefined): string {
    return text ? this.i18n.t(text) : '';
  }
}

@NgModule({ declarations: [TPipe], exports: [TPipe] })
export class I18nModule {}
