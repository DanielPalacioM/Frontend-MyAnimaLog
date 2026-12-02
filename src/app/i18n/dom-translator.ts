import { EN } from './en';
import { EN_APP, MONTHS_ES_EN } from './en-app';

/**
 * Traduce al inglés lo que aparece en pantalla cuando el idioma es inglés: textos, placeholder, title y aria-label.
 * Así cubre toda la app (incluidas las pantallas que no usan el pipe `t`) sin tocar cada plantilla.
 * Busca el texto exacto (espacios colapsados) en el diccionario; si no está, queda en español.
 */
const DICT: Record<string, string> = { ...EN_APP, ...EN };
const ATTRS = ['placeholder', 'title', 'aria-label', 'label', 'header', 'message', 'subheader'];
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

const DATE_RE = /\b(\d{1,2})\s+(ene|feb|mar|abr|may|jun|jul|ago|sept?|oct|nov|dic)\.?(\s+\d{4})?/gi;
const PATTERNS: Array<[RegExp, (m: RegExpMatchArray) => string]> = [
  [/^(\d+) años?$/, (m) => `${m[1]} year${m[1] === '1' ? '' : 's'}`],
  [/^(\d+) mes(?:es)?$/, (m) => `${m[1]} month${m[1] === '1' ? '' : 's'}`],
  [/^(\d+) días?$/, (m) => `${m[1]} day${m[1] === '1' ? '' : 's'}`],
  [/^Hace (\d+) (min|h|días?)$/, (m) => `${m[1]} ${m[2].startsWith('d') ? 'd' : m[2]} ago`],
  [/^¡?Hola,? (.+?)!?$/, (m) => `Hi, ${m[1]}!`],
];

export function translateText(raw: string): string {
  const key = norm(raw);
  if (!key || !/[A-Za-zÁÉÍÓÚáéíóúñ¿¡]/.test(key)) return raw;
  let out = DICT[key];
  if (out === undefined) {
    for (const [re, fn] of PATTERNS) {
      const m = key.match(re);
      if (m) { out = fn(m); break; }
    }
  }
  if (out === undefined && DATE_RE.test(key)) {
    DATE_RE.lastIndex = 0;
    out = key.replace(DATE_RE, (_s, d, mo, y) => `${MONTHS_ES_EN[String(mo).toLowerCase()] ?? mo} ${d}${y ? ',' + y : ''}`);
  }
  DATE_RE.lastIndex = 0;
  if (out === undefined || out === key) return raw;
  // conserva los espacios de los extremos
  const lead = raw.match(/^\s*/)![0];
  const trail = raw.match(/\s*$/)![0];
  return lead + out + trail;
}

function fixNode(node: Node): void {
  if (node.nodeType === Node.TEXT_NODE) {
    const parent = node.parentElement;
    if (parent && /^(SCRIPT|STYLE|TEXTAREA)$/.test(parent.tagName)) return;
    const v = node.nodeValue ?? '';
    const t = translateText(v);
    if (t !== v) node.nodeValue = t;
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  const el = node as Element;
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (v) {
      const t = translateText(v);
      if (t !== v) el.setAttribute(a, t);
    }
  }
  el.childNodes.forEach(fixNode);
  const sr = (el as HTMLElement).shadowRoot;
  if (sr) sr.childNodes.forEach(fixNode);
}

let started = false;
export function startDomTranslator(): void {
  if (started || typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  started = true;
  const run = () => {
    fixNode(document.body);
    new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === 'characterData') fixNode(r.target);
        else if (r.type === 'attributes') fixNode(r.target);
        else r.addedNodes.forEach(fixNode);
      }
    }).observe(document.body, {
      subtree: true, childList: true, characterData: true,
      attributes: true, attributeFilter: ATTRS,
    });
  };
  if (document.body) run(); else document.addEventListener('DOMContentLoaded', run);
}
