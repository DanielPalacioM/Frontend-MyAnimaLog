import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { Visit, Treatment, Medication, LabResult, Surgery } from 'src/app/models/medical-history.model';

@Injectable({
  providedIn: 'root'
})
export class MedicalHistoryService {
  private baseUrl = environment.apiUrl;

  private getUserId(): string {
  return localStorage.getItem('userId') || '';
}

  constructor(private http: HttpClient) {}

  // ============ VISITAS (visits) ============

  createVisit(visit: Partial<Visit>): Observable<Visit> {
  const userId = this.getUserId();
  return this.http.post<Visit>(`${this.baseUrl}/visits`, { ...visit, userId });
}

  getVisitById(id: string): Observable<Visit> {
    return this.http.get<Visit>(`${this.baseUrl}/visits/${id}`);
  }

  getVisitsByPet(petId: string): Observable<Visit[]> {
  return this.http.get<{ success: boolean; data: Visit[]; count: number }>(`${this.baseUrl}/visits/pet/${petId}`).pipe(
    map(response => response.data)
  );
}

  getVisitsByDateRange(startDate: string, endDate: string): Observable<Visit[]> {
    return this.http.get<Visit[]>(`${this.baseUrl}/visits/date-range`, {
      params: { startDate, endDate }
    });
  }

  addTreatmentToVisit(visitId: string, data: { diagnosis: string; notes: string }): Observable<Visit> {
    return this.http.patch<Visit>(`${this.baseUrl}/visits/${visitId}/treatment`, data);
  }

  /** Corrige una visita. El PUT antiguo ya no existe (405 USE_CORRECTION_ENDPOINT): se usa /corrections con un motivo obligatorio. */
  updateVisit(id: string, data: Partial<Visit>, reason: string): Observable<Visit> {
  return this.http.post<Visit>(`${this.baseUrl}/visits/${id}/corrections`, { ...data, reason });
}

  // ============ TRATAMIENTOS (treatments) ============

  createTreatment(treatment: Partial<Treatment> & { petId: string }): Observable<Treatment> {
  const userId = this.getUserId();
  // El backend exige petId para las notificaciones (igual que lab)
  return this.http.post<{ success: boolean; data: Treatment }>(`${this.baseUrl}/treatments`, { ...treatment, pet_id: treatment.petId, userId }).pipe(
    map(response => response.data)
  );
}

  addMedicationToTreatment(treatmentId: string, medication: Medication, petId: string): Observable<Treatment> {
    // El backend exige userId y petId para las notificaciones
    const userId = this.getUserId();
    return this.http.post<Treatment>(`${this.baseUrl}/treatments/${treatmentId}/add-medication`, { ...medication, petId, pet_id: petId, userId });
  }

  isTreatmentActive(treatmentId: string): Observable<{ isActive: boolean }> {
    return this.http.get<{ isActive: boolean }>(`${this.baseUrl}/treatments/${treatmentId}/is-active`);
  }

  getTreatmentById(id: string): Observable<Treatment> {
  return this.http.get<{ success: boolean; data: Treatment }>(`${this.baseUrl}/treatments/${id}`).pipe(
    map(response => response.data)
  );
}

getTreatmentForVisit(visitId: string): Observable<Treatment[]> {
  return this.http.get<{ success: boolean; data: Treatment[]; count: number }>(`${this.baseUrl}/visits/${visitId}/treatment`).pipe(
    map(response => response.data)
  );
}

/** Corrige un tratamiento (/corrections, con motivo obligatorio). */
updateTreatment(id: string, treatment: Partial<Treatment>, reason: string): Observable<Treatment> {
  return this.http.post<{ success: boolean; data: Treatment }>(`${this.baseUrl}/treatments/${id}/corrections`, { ...treatment, reason }).pipe(
    map(response => response.data)
  );
}

  deleteTreatment(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/treatments/${id}`);
  }

  // ============ LABORATORIO (lab) ============

  createLabResult(lab: { petId: string; visit_id: string; name: string; result: string; normal_range: string; date: string; notes?: string }): Observable<LabResult> {
  const userId = this.getUserId();
  // El backend de lab usa snake_case (visit_id, normal_range), así que también enviamos pet_id
  return this.http.post<LabResult>(`${this.baseUrl}/lab`, { ...lab, pet_id: lab.petId, userId });
}

  getLabResultsByVisit(visitId: string): Observable<LabResult[]> {
  return this.http.get<LabResult | LabResult[]>(
    `${this.baseUrl}/lab`,
    {
      params: {
        visit_id: visitId
      }
    }
  ).pipe(
    map(response => Array.isArray(response) ? response : response ? [response] : []),
    // Medical responde 500 cuando la visita no tiene exámenes (verificado el 26 nov; reportado a backend):
    // se trata como lista vacía para no romper el historial. Otros errores (403, red) sí se propagan.
    catchError((err: any) => {
      if (err?.status === 500) { console.warn('⚠️ /lab respondió 500 (visita sin exámenes):', visitId); return of([] as LabResult[]); }
      return throwError(() => err);
    })
  );
}

  /** Corrige un examen: el backend ya no acepta PATCH; queda una nueva versión con el motivo (obligatorio). */
  correctLabResult(labId: string, data: Partial<Pick<LabResult, 'result' | 'notes'>> & Record<string, any>, reason: string): Observable<LabResult> {
  return this.http.post<LabResult>(`${this.baseUrl}/lab/${labId}/corrections`, { ...data, reason });
}

  // ============ CIRUGÍAS (surgery) ============

  createSurgery(surgery: Partial<Surgery>): Observable<Surgery> {
  const userId = this.getUserId();
  return this.http.post<{ success: boolean; data: Surgery }>(`${this.baseUrl}/surgery`, { ...surgery, userId }).pipe(
    map(response => response.data)
  );
}

 getSurgeriesByPet(petId: string): Observable<Surgery[]> {
  return this.http.get<{ success: boolean; data: Surgery[]; count: number }>(`${this.baseUrl}/surgery`, {
    params: { petId }
  }).pipe(
    map(response => response.data)
  );
}

 getSurgeryById(id: string): Observable<Surgery> {
  return this.http.get<{ success: boolean; data: Surgery }>(`${this.baseUrl}/surgery/${id}`).pipe(
    map(response => response.data)
  );
}

 /** Corrige una cirugía (/corrections, con motivo obligatorio). */
 updateSurgery(id: string, data: Partial<Surgery>, reason: string): Observable<Surgery> {
  return this.http.post<{ success: boolean; data: Surgery }>(`${this.baseUrl}/surgery/${id}/corrections`, { ...data, reason }).pipe(
    map(response => response.data)
  );
}

 updateSurgeryStatus(id: string, data: { status: string; outcome?: string }): Observable<Surgery> {
  return this.http.patch<{ success: boolean; data: Surgery }>(`${this.baseUrl}/surgery/${id}`, data).pipe(
    map(response => response.data)
  );
}

 deleteSurgery(id: string): Observable<any> {
  return this.http.delete(`${this.baseUrl}/surgery/${id}`);
}
}