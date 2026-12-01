/**
 * Cómo se ve y adónde lleva cada notificación (pantalla de Notificaciones).
 * Lógica pura: sin Angular, para poder probarla.
 *
 * El backend (Notifications) solo manda `{ type, title, message }`, sin `petId` ni ruta,
 * así que la mascota se deduce buscando su nombre en el texto.
 */

export type NotifTone = 'purple' | 'orange' | 'green' | 'red' | 'blue' | 'gray';

export interface NotifTarget {
  route: string[];
  queryParams?: Record<string, string>;
  /** Texto del botón/flecha: "Ver vacunas", "Ver mis citas"… */
  label: string;
}

export interface NotifKind {
  icon: string;
  tone: NotifTone;
  /** Etiqueta corta de la categoría ("Vacunas", "Citas"…). */
  category: string;
  target: NotifTarget | null;
}

export interface PetRef { id: string; name: string }

const norm = (s: string) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** La mascota cuyo nombre aparece en el texto (el nombre más largo gana: "Luna Bella" antes que "Luna"). */
export function findPetInText(text: string, pets: PetRef[]): PetRef | null {
  const t = ` ${norm(text).replace(/[^a-z0-9ñ ]/g, ' ')} `;
  const hits = pets
    .filter(p => p.name && p.name.trim().length >= 2)
    .filter(p => t.includes(` ${norm(p.name).trim()} `))
    .sort((a, b) => b.name.length - a.name.length);
  return hits[0] || null;
}

/** Ícono, color, categoría y destino de una notificación. */
export function notificationKind(n: { type: string; title: string; message: string }, pets: PetRef[] = []): NotifKind {
  const text = `${n.title} ${n.message}`;
  const pet = findPetInText(text, pets);
  const t = norm(text);
  const type = (n.type || '').toUpperCase();

  if (type.startsWith('APPOINTMENT_')) {
    const tone: NotifTone = type === 'APPOINTMENT_REJECTED' || type === 'APPOINTMENT_CANCELLED' ? 'red'
      : type === 'APPOINTMENT_CONFIRMED' || type === 'APPOINTMENT_COMPLETED' ? 'green' : 'purple';
    return { icon: 'calendar-outline', tone, category: 'Citas', target: { route: ['/vet/appointments'], label: 'Ver mis citas' } };
  }

  switch (type) {
    case 'PET_INVITATION':
    case 'SHARED_ACCESS':
      return { icon: 'people-outline', tone: 'blue', category: 'Perfiles compartidos', target: { route: ['/shared-profiles'], label: 'Ver perfiles compartidos' } };
    case 'VACCINE_DUE':
      return {
        icon: 'medkit-outline', tone: 'orange', category: 'Vacunas',
        target: pet ? { route: ['/vaccine-timeline'], queryParams: { petId: pet.id }, label: `Ver vacunas de ${pet.name}` } : null,
      };
    case 'MEDICAL':
      return {
        icon: 'document-text-outline', tone: 'green', category: 'Historial médico',
        target: pet ? { route: ['/medical-history', pet.id], label: `Ver historial de ${pet.name}` } : null,
      };
    case 'VETERINARY_ALERT':
    case 'USER_LINKED':
    case 'PET_CLAIMED':
      return { icon: 'business-outline', tone: 'purple', category: 'Veterinaria', target: { route: ['/vet'], label: 'Ver mis veterinarias' } };
  }

  // GENERAL: se clasifica por el texto (calendario, desparasitación, vacuna…).
  if (/desparasit/.test(t)) {
    return { icon: 'shield-checkmark-outline', tone: 'green', category: 'Salud', target: pet ? { route: ['/pet-health', pet.id, 'deworming'], label: `Ver desparasitación de ${pet.name}` } : null };
  }
  if (/vacun/.test(t)) {
    return { icon: 'medkit-outline', tone: 'orange', category: 'Vacunas', target: pet ? { route: ['/vaccine-timeline'], queryParams: { petId: pet.id }, label: `Ver vacunas de ${pet.name}` } : null };
  }
  if (/\bcita\b|veterinari|clinica/.test(t)) {
    return { icon: 'calendar-outline', tone: 'purple', category: 'Citas', target: { route: ['/vet/appointments'], label: 'Ver mis citas' } };
  }
  if (/calendario|evento|recordatorio|medicamento|tratamiento|bano|peluqueria/.test(t)) {
    return { icon: 'alarm-outline', tone: 'orange', category: 'Recordatorio', target: { route: ['/calendar'], label: 'Ver calendario' } };
  }
  if (/mascota|perfil/.test(t) && pet) {
    return { icon: 'paw-outline', tone: 'purple', category: 'Mascotas', target: { route: ['/pet-profile', pet.id], label: `Ver a ${pet.name}` } };
  }
  return { icon: 'notifications-outline', tone: 'gray', category: 'General', target: null };
}

export interface DaySection<T> { key: string; label: string; items: T[] }

function dayStart(d: Date): number { return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); }

/** Agrupa (ya ordenadas, más recientes primero) en Hoy, Ayer, Esta semana y Antes. */
export function groupByDay<T extends { date: Date }>(list: T[], now = new Date()): DaySection<T>[] {
  const today = dayStart(now);
  const DAY = 86400000;
  const buckets: DaySection<T>[] = [
    { key: 'today', label: 'Hoy', items: [] },
    { key: 'yesterday', label: 'Ayer', items: [] },
    { key: 'week', label: 'Esta semana', items: [] },
    { key: 'older', label: 'Antes', items: [] },
  ];
  for (const n of list) {
    const d = dayStart(n.date);
    const i = d >= today ? 0 : d >= today - DAY ? 1 : d >= today - 6 * DAY ? 2 : 3;
    buckets[i].items.push(n);
  }
  return buckets.filter(b => b.items.length);
}

/** "Hace 5 min", "Hace 3 h", "Ayer, 3:40 p. m.", "12 nov". */
export function relativeTime(date: Date, now = new Date()): string {
  const diff = Math.max(0, now.getTime() - date.getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'Ahora';
  if (min < 60) return `Hace ${min} min`;
  const today = dayStart(now);
  const d = dayStart(date);
  const hour = date.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit', hour12: true });
  if (d === today) return Math.floor(min / 60) < 6 ? `Hace ${Math.floor(min / 60)} h` : hour;
  if (d === today - 86400000) return `Ayer, ${hour}`;
  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString('es-ES', sameYear ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
}
