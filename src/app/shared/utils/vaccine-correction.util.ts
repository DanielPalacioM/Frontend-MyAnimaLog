import { Vaccine } from 'src/app/models/vaccine.model';

/** Campos de una vacuna que el dueño puede corregir (los mismos que acepta `POST /vaccines/{id}/corrections`). */
const CORRECTABLE: Array<keyof Vaccine> = ['name', 'lotNumber', 'applicationDate', 'nextDoseDate', 'veterinarian', 'notes'];

/**
 * El backend no sobrescribe la vacuna al corregirla: deja los campos originales y manda la última versión en `correctedValues`.
 * Esta función devuelve la vacuna "vigente": los valores corregidos encima de los originales. Sin corrección, la deja igual.
 */
export function applyVaccineCorrection(v: Vaccine): Vaccine {
  const c = v?.correctedValues;
  if (!c || typeof c !== 'object') return v;
  const out: Vaccine = { ...v };
  for (const key of CORRECTABLE) {
    if (key in c && (c as Record<string, unknown>)[key] !== undefined) {
      (out as unknown as Record<string, unknown>)[key] = (c as Record<string, unknown>)[key];
    }
  }
  return out;
}

export function applyVaccineCorrections(list: Vaccine[] | null | undefined): Vaccine[] {
  return Array.isArray(list) ? list.map(applyVaccineCorrection) : [];
}
