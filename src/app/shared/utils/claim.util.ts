/**
 * Reclamar una mascota que registró una clínica (walk-in, Fase 4B). Lógica pura, sin Angular.
 * Contrato: `docs/WALKIN_PETS.md` §3. El token del enlace viaja siempre en el **cuerpo**, nunca en la URL de la API.
 */

/** El token de reclamo son 32 bytes en base64url (43 caracteres). Se acepta un margen por si cambia el largo. */
const TOKEN_RE = /^[A-Za-z0-9_-]{20,128}$/;

/** Saca el token de lo que llegue: el token solo o el enlace completo (`https://…/claim/<token>`). Devuelve `null` si no parece uno. */
export function extractClaimToken(raw: string | null | undefined): string | null {
  const s = (raw ?? '').trim();
  if (!s) return null;
  let last = s;
  try {
    last = new URL(s).pathname;
  } catch {
    /* no era un enlace: puede ser el token solo o `/claim/<token>` */
  }
  const segment = last.split('/').filter(Boolean).pop() ?? '';
  const token = decodeURIComponent(segment.split('?')[0]);
  return TOKEN_RE.test(token) ? token : null;
}

export interface ClaimPreview {
  petName: string;
  species: string;
  /** `null` si Veterinary no respondió a tiempo: no bloquea la vista previa. */
  veterinaryName: string | null;
}

export interface ClaimResult {
  petId: string;
  petName: string;
  claimStatus: string;
}

export type ClaimErrorCode = 'CLAIM_TOKEN_INVALID' | 'UNAUTHENTICATED' | 'NETWORK' | 'UNKNOWN';

export interface ClaimError {
  code: ClaimErrorCode;
  status: number;
}

export function parseClaimError(err: any): ClaimError {
  const status: number = err?.status ?? 0;
  const code = err?.error?.code;
  if (code === 'CLAIM_TOKEN_INVALID') return { code, status };
  if (status === 404) return { code: 'CLAIM_TOKEN_INVALID', status };
  if (status === 401) return { code: 'UNAUTHENTICATED', status };
  if (status === 0) return { code: 'NETWORK', status };
  return { code: 'UNKNOWN', status };
}

/**
 * Un solo mensaje para token inexistente, vencido o usado: el backend no los distingue a propósito (para que nadie
 * pueda sondear tokens), así que la app tampoco intenta adivinar el motivo.
 */
export function claimErrorText(e: ClaimError): { title: string; detail: string } {
  switch (e.code) {
    case 'CLAIM_TOKEN_INVALID':
      return { title: 'Este enlace ya no es válido', detail: 'Pídele a la clínica que te envíe uno nuevo.' };
    case 'UNAUTHENTICATED':
      return { title: 'Tu sesión venció', detail: 'Inicia sesión de nuevo para reclamar a tu mascota.' };
    case 'NETWORK':
      return { title: 'No pudimos conectar', detail: 'Revisa tu conexión e intenta de nuevo.' };
    default:
      return { title: 'Algo salió mal', detail: 'Intenta de nuevo en un momento.' };
  }
}

/** "Perro" → "tu perro"; sin especie, "tu mascota". */
export function petNoun(species: string | null | undefined): string {
  const s = (species ?? '').trim().toLowerCase();
  return s ? `tu ${s}` : 'tu mascota';
}
