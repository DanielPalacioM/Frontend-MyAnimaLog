import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/authServices/auth';
import { extractVetCode } from '../shared/utils/vet.util';
import { extractClaimToken } from '../shared/utils/claim.util';

export const PENDING_VET_CODE_KEY = 'pendingVetCode';
/** Token del enlace de reclamo (`/claim/<token>`) que quedó pendiente antes de iniciar sesión. */
export const PENDING_CLAIM_TOKEN_KEY = 'pendingClaimToken';

/** Devuelve el token de reclamo que quedó pendiente antes de iniciar sesión (y lo olvida). */
export function takePendingClaimToken(): string | null {
  const t = localStorage.getItem(PENDING_CLAIM_TOKEN_KEY);
  localStorage.removeItem(PENDING_CLAIM_TOKEN_KEY);
  return t ? extractClaimToken(t) : null;
}

/** Devuelve el código de clínica que quedó pendiente antes de iniciar sesión (y lo olvida). */
export function takePendingVetCode(): string | null {
  const code = localStorage.getItem(PENDING_VET_CODE_KEY);
  localStorage.removeItem(PENDING_VET_CODE_KEY);
  return code ? extractVetCode(code) : null;
}

/** A dónde ir después de entrar: a reclamar la mascota o a vincular la clínica si venía de un enlace; si no, al Home. */
export function afterLoginUrl(router: Router) {
  const token = takePendingClaimToken();
  if (token) return router.createUrlTree(['/claim', token]);
  const code = takePendingVetCode();
  return code ? router.createUrlTree(['/vet/link'], { queryParams: { code } }) : router.createUrlTree(['/home']);
}

/**
 * El enlace que la clínica le entrega al dueño (`/claim/<token>`) puede abrirse sin sesión o sin cuenta.
 * Se guarda el token, se manda al login (o al registro desde ahí) y, al entrar, el login lo retoma.
 */
export const claimGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggedIn()) return true;
  const token = extractClaimToken(route.paramMap.get('token'));
  if (token) localStorage.setItem(PENDING_CLAIM_TOKEN_KEY, token);
  return router.createUrlTree(['/login']);
};

/**
 * El enlace que la clínica manda al dueño (`/vet/link?code=VET-XXXXXXXX`) puede abrirse sin sesión o sin cuenta.
 * Se guarda el código, se manda al login (o al registro desde ahí) y, al entrar, el login lo retoma.
 */
export const vetLinkGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggedIn()) return true;

  const code = extractVetCode(route.queryParamMap.get('code') ?? '');
  if (code) localStorage.setItem(PENDING_VET_CODE_KEY, code);
  return router.createUrlTree(['/login']);
};
