import { Injectable } from '@angular/core';
import { TUTORIAL_STEPS, TUTORIAL_GALLERY } from './tutorial-content';

/**
 * Un paso del tutorial interactivo. `target` es el valor del atributo
 * `data-tour` del elemento a resaltar; sin target el paso se muestra
 * centrado (bienvenida, cierre).
 */
export interface TutorialStep {
  target?: string;
  title: string;
  text: string;
}

/** Una diapositiva del tutorial con imágenes. */
export interface TutorialSlide {
  image: string;
  title: string;
  text: string;
}

export type TutorialKey =
  | 'home-general'
  | 'home-no-pets'
  | 'home-pets'
  | 'pet-profile'
  | 'medical-history'
  | 'vaccine-timeline'
  | 'calendar'
  | 'maps';

// Guías de cada sección: se pueden volver a activar desde el botón de tutorial del Home.
const SECTION_KEYS: TutorialKey[] = ['pet-profile', 'medical-history', 'vaccine-timeline', 'calendar', 'maps'];

/** Días desde que se creó la cuenta durante los que se considera "recién registrada". */
export const NEW_ACCOUNT_DAYS = 7;

/** ¿La cuenta se creó hace menos de `days` días? Fecha inválida o futura absurda → false. */
export function isNewAccount(createdAt: string | null | undefined, now: number = Date.now(), days: number = NEW_ACCOUNT_DAYS): boolean {
  const t = Date.parse(createdAt ?? '');
  if (Number.isNaN(t)) return false;
  const age = now - t;
  return age >= -86_400_000 && age < days * 86_400_000;
}

@Injectable({ providedIn: 'root' })
export class TutorialService {

  private get uid(): string { return localStorage.getItem('userId') || ''; }

  /** Guarda cuándo se creó la cuenta (viene en el perfil). Sin esto el tutorial no se muestra solo. */
  rememberAccount(createdAt?: string | null): void {
    if (createdAt) localStorage.setItem(`account_created_${this.uid}`, createdAt);
  }

  /**
   * El tutorial solo le sale a una persona recién registrada (cuenta de menos de 7 días), no a quien entra a su cuenta
   * de siempre desde un teléfono nuevo. "Volver a ver las guías" (menú del Home) lo reactiva a propósito.
   */
  isNewUser(now: number = Date.now()): boolean {
    return isNewAccount(localStorage.getItem(`account_created_${this.uid}`), now) || localStorage.getItem(`tutorial_forced_${this.uid}`) === 'true';
  }

  /** Se muestra si es una cuenta nueva y esa guía aún no se vio. */
  shouldShow(key: TutorialKey): boolean {
    return this.isNewUser() && !this.hasSeen(key);
  }

  // Por usuario: si dos cuentas usan el mismo teléfono, cada una ve su tutorial.
  private storageKey(key: TutorialKey): string {
    return `tutorial_${key}_${localStorage.getItem('userId') || ''}`;
  }

  hasSeen(key: TutorialKey): boolean {
    return localStorage.getItem(this.storageKey(key)) === 'true';
  }

  markSeen(key: TutorialKey): void {
    localStorage.setItem(this.storageKey(key), 'true');
  }

  resetSections(): void {
    localStorage.setItem(`tutorial_forced_${this.uid}`, 'true');
    SECTION_KEYS.forEach(key => localStorage.removeItem(this.storageKey(key)));
  }

  getSteps(...keys: TutorialKey[]): TutorialStep[] {
    return ([] as TutorialStep[]).concat(...keys.map(key => TUTORIAL_STEPS[key]));
  }

  getGallery(): TutorialSlide[] {
    return TUTORIAL_GALLERY;
  }
}
