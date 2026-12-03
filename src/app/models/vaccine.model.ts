export type VaccineStatus = 'applied' | 'pending' | 'late' | 'suggested';

export interface Vaccine {
  id: string;
  petId: string;
  name: string;
  lotNumber: string;
  applicationDate: string;
  nextDoseDate?: string;
  veterinarian: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
  /** Última corrección (el backend deja intactos los campos originales). Ver `applyVaccineCorrection`. */
  correctedValues?: Partial<Pick<Vaccine, 'name' | 'lotNumber' | 'applicationDate' | 'nextDoseDate' | 'veterinarian' | 'notes'>> | null;
  correctionCount?: number;
}