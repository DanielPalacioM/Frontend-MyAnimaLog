import { CalendarEventPayload, EventType } from 'src/app/models/calendar-event.model';

/**
 * Evento del calendario para la próxima dosis de una vacuna o una desparasitación (lógica pura).
 * El evento arranca a las 9:00 (hora local) del día de la dosis y el aviso sale a las 9:00 del día anterior.
 */
export interface NextDoseInput {
  petId: string;
  petName: string;
  /** "Rabia", "Drontal"… */
  what: string;
  kind: 'VACCINE' | 'DEWORMING';
  /** `YYYY-MM-DD`. */
  nextDose: string;
  /** Si el dueño quiere que el calendario le avise el día anterior. */
  remind: boolean;
}

const pad = (n: number) => String(n).padStart(2, '0');
const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** `null` si la fecha no sirve o ya pasó (no se agenda algo en el pasado). */
export function nextDoseEvent(i: NextDoseInput, now: Date = new Date()): Omit<CalendarEventPayload, 'userId'> | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(i.nextDose)) return null;
  const start = new Date(`${i.nextDose}T09:00:00`);
  if (Number.isNaN(start.getTime()) || isoDay(start) < isoDay(now)) return null;

  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const dayBefore = new Date(start.getTime() - 24 * 60 * 60 * 1000);
  // El aviso del día anterior solo sirve si todavía no pasó.
  const canRemind = i.remind && dayBefore.getTime() > now.getTime();
  const type: EventType = i.kind === 'VACCINE' ? 'VET_APPOINTMENT' : 'MEDICATION';
  const name = i.petName || 'tu mascota';

  return {
    petId: i.petId,
    title: i.kind === 'VACCINE' ? `Refuerzo ${i.what} · ${name}` : `Desparasitar a ${name} (${i.what})`,
    description: i.kind === 'VACCINE'
      ? `Próxima dosis de ${i.what} de ${name}. Agéndala con tu veterinaria.`
      : `Próxima desparasitación de ${name} con ${i.what}. Es una referencia general: confírmala con tu veterinario.`,
    eventType: type,
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    reminderEnabled: canRemind,
    ...(canRemind ? { reminderAt: dayBefore.toISOString() } : {}),
  };
}

/** "15 ene 2026": el día en que sale el aviso (un día antes de la dosis). */
export function reminderDayLabel(nextDose: string): string {
  const d = new Date(`${nextDose}T09:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() - 1);
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}
