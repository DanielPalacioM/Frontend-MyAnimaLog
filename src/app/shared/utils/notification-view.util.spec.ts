import { findPetInText, groupByDay, notificationKind, relativeTime } from './notification-view.util';

describe('notification-view.util', () => {
  const pets = [{ id: 'p1', name: 'Luna' }, { id: 'p2', name: 'Luna Bella' }, { id: 'p3', name: 'Max' }];

  it('encuentra la mascota por nombre, sin tildes ni mayúsculas, y prefiere el nombre más largo', () => {
    expect(findPetInText('La vacuna de LUNA vence mañana', pets)?.id).toBe('p1');
    expect(findPetInText('Recordatorio para Luna Bella', pets)?.id).toBe('p2');
    expect(findPetInText('Maximiliano', pets)).toBeNull();
    expect(findPetInText('Nada que ver', pets)).toBeNull();
  });

  it('las citas llevan a Mis citas con el color del estado', () => {
    const k = notificationKind({ type: 'APPOINTMENT_CONFIRMED', title: 'Cita confirmada', message: '' });
    expect(k.target?.route).toEqual(['/vet/appointments']);
    expect(k.tone).toBe('green');
    expect(notificationKind({ type: 'APPOINTMENT_REJECTED', title: '', message: '' }).tone).toBe('red');
  });

  it('una vacuna por vencer lleva a las vacunas de esa mascota; sin mascota no tiene destino', () => {
    const k = notificationKind({ type: 'VACCINE_DUE', title: 'Vacuna por vencer', message: 'La rabia de Max vence el 2 dic' }, pets);
    expect(k.target?.route).toEqual(['/vaccine-timeline']);
    expect(k.target?.queryParams).toEqual({ petId: 'p3' });
    expect(notificationKind({ type: 'VACCINE_DUE', title: 'Vacuna', message: '' }, pets).target).toBeNull();
  });

  it('las GENERAL se clasifican por el texto', () => {
    expect(notificationKind({ type: 'GENERAL', title: 'Evento agregado', message: 'Se agregó al calendario' }).target?.route).toEqual(['/calendar']);
    expect(notificationKind({ type: 'GENERAL', title: 'Desparasitación', message: 'Toca desparasitar a Luna' }, pets).target?.route)
      .toEqual(['/pet-health', 'p1', 'deworming']);
    expect(notificationKind({ type: 'GENERAL', title: 'Hola', message: 'Bienvenido' }).target).toBeNull();
  });

  it('agrupa en Hoy, Ayer, Esta semana y Antes', () => {
    const now = new Date(2026, 10, 30, 12, 0);
    const at = (d: number) => ({ date: new Date(2026, 10, d, 9, 0) });
    const sections = groupByDay([at(30), at(29), at(26), at(10)], now);
    expect(sections.map(s => s.label)).toEqual(['Hoy', 'Ayer', 'Esta semana', 'Antes']);
    expect(groupByDay([at(30)], now).length).toBe(1);
  });

  it('el tiempo relativo es corto y en español', () => {
    const now = new Date(2026, 10, 30, 12, 0);
    expect(relativeTime(new Date(2026, 10, 30, 11, 55), now)).toBe('Hace 5 min');
    expect(relativeTime(new Date(2026, 10, 30, 9, 0), now)).toBe('Hace 3 h');
    expect(relativeTime(new Date(2026, 10, 29, 9, 0), now)).toMatch(/^Ayer, /);
  });
});
