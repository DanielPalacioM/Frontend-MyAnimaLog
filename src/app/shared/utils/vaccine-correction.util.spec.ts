import { Vaccine } from 'src/app/models/vaccine.model';
import { applyVaccineCorrection, applyVaccineCorrections } from './vaccine-correction.util';

const base: Vaccine = {
  id: 'v1', petId: 'p1', name: 'Rabia', lotNumber: 'QA-1', applicationDate: '2026-12-01T00:00:00.000Z',
  nextDoseDate: '2027-12-01T00:00:00.000Z', veterinarian: 'Dr QA', notes: 'prueba',
};

describe('applyVaccineCorrection', () => {
  it('sin corrección deja la vacuna igual', () => {
    expect(applyVaccineCorrection(base)).toBe(base);
    expect(applyVaccineCorrection({ ...base, correctedValues: null })).toEqual({ ...base, correctedValues: null });
  });

  it('pone los valores corregidos encima de los originales', () => {
    const v = applyVaccineCorrection({ ...base, correctionCount: 1, correctedValues: { lotNumber: 'QA-2', notes: 'corregida' } });
    expect(v.lotNumber).toBe('QA-2');
    expect(v.notes).toBe('corregida');
    expect(v.name).toBe('Rabia');
    expect(v.nextDoseDate).toBe(base.nextDoseDate);
  });

  it('una próxima dosis corregida a null la quita', () => {
    const v = applyVaccineCorrection({ ...base, correctedValues: { nextDoseDate: null as unknown as string } });
    expect(v.nextDoseDate).toBeNull();
  });

  it('applyVaccineCorrections tolera respuestas que no son lista', () => {
    expect(applyVaccineCorrections(undefined)).toEqual([]);
    expect(applyVaccineCorrections([base]).length).toBe(1);
  });
});
