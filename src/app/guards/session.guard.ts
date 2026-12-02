import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/authServices/auth';

/**
 * Pantallas que necesitan sesión. Sin sesión guardada va al login; con ella entra directo
 * (si el token venció, el interceptor lo renueva solo con el refresh token).
 */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.hasSession() ? true : inject(Router).createUrlTree(['/login']);
};

/**
 * Login y pantalla de arranque: quien ya inició sesión no vuelve a verlo. Se queda dentro de la app hasta que
 * cierre sesión desde Perfil (o el servidor rechace la renovación de su sesión).
 */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.hasSession() ? inject(Router).createUrlTree(['/home']) : true;
};
