import { nextDoseEvent, reminderDayLabel } from './next-dose-event.util';

describe('next-dose-event.util', () => {
  const now = new Date('2026-12-01T10:00:00');
  const base = { petId: 'p1', petName: 'Luna', what: 'Rabia', kind: 'VACCINE' as const, nextDose: '2027-01-15', remind: true };

  it('crea el evento de la próxima dosis con aviso el día anterior', () => {
    const e = nextDoseEvent(base, now)!;
    expect(e.petId).toBe('p1');
    expect(e.title).toBe('Refuerzo Rabia · Luna');
    expect(e.eventType).toBe('VET_APPOINTMENT');
    expect(new Date(e.startDate).getTime() - new Date(e.reminderAt!).getTime()).toBe(24 * 60 * 60 * 1000);
    expect(e.reminderEnabled).toBeTrue();
  });

  it('la desparasitación es un medicamento y avisa que debe validarla el veterinario', () => {
    const e = nextDoseEvent({ ...base, kind: 'DEWORMING', what: 'Drontal' }, now)!;
    expect(e.eventType).toBe('MEDICATION');
    expect(e.title).toContain('Desparasitar a Luna');
    expect(e.description).toContain('veterinario');
  });

  it('sin recordatorio, o con el aviso ya vencido, queda el evento sin aviso', () => {
    expect(nextDoseEvent({ ...base, remind: false }, now)!.reminderEnabled).toBeFalse();
    // La dosis es mañana a las 9:00 y "ahora" es después de las 9:00 de hoy: el aviso del día anterior ya pasó.
    const e = nextDoseEvent({ ...base, nextDose: '2026-12-02' }, now)!;
    expect(e.reminderEnabled).toBeFalse();
    expect(e.reminderAt).toBeUndefined();
  });

  it('no agenda fechas pasadas ni inválidas', () => {
    expect(nextDoseEvent({ ...base, nextDose: '2026-11-30' }, now)).toBeNull();
    expect(nextDoseEvent({ ...base, nextDose: '' }, now)).toBeNull();
    expect(nextDoseEvent({ ...base, nextDose: 'mañana' }, now)).toBeNull();
    // Hoy sí (la dosis es hoy).
    expect(nextDoseEvent({ ...base, nextDose: '2026-12-01' }, now)).not.toBeNull();
  });

  it('el día del aviso es un día antes de la dosis', () => {
    expect(reminderDayLabel('2027-01-15')).toContain('14');
    expect(reminderDayLabel('xx')).toBe('');
  });
});
