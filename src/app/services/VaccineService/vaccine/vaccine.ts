import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { map } from 'rxjs/operators';
import { Vaccine } from 'src/app/models/vaccine.model';
import { applyVaccineCorrections } from 'src/app/shared/utils/vaccine-correction.util';

@Injectable({
  providedIn: 'root'
})
export class VaccineService {
  private baseUrl = `${environment.apiUrl}/vaccines`;

  constructor(private http: HttpClient) {}

  private getUserId(): string {
    return localStorage.getItem('userId') || '';
  }

  createVaccine(vaccine: Partial<Vaccine>): Observable<Vaccine> {
    const userId = this.getUserId();
    return this.http.post<Vaccine>(this.baseUrl, { ...vaccine, userId });
  }

  getVaccinesByPet(petId: string): Observable<Vaccine[]> {
    // el backend guarda las correcciones aparte (`correctedValues`): aquí se aplican para que todas las pantallas vean la vacuna vigente
    return this.http.get<Vaccine[]>(this.baseUrl, {
      params: { petId }
    }).pipe(map(list => applyVaccineCorrections(list)));
  }

  isVaccineDue(id: string): Observable<{ isDue: boolean }> {
    return this.http.get<{ isDue: boolean }>(`${this.baseUrl}/${id}/due`);
  }

  /** Corrige una vacuna. El PUT antiguo ya no existe: se usa /corrections con un motivo obligatorio. */
  updateVaccine(id: string, data: Partial<Vaccine>, reason: string): Observable<Vaccine> {
    return this.http.post<Vaccine>(`${this.baseUrl}/${id}/corrections`, { ...data, reason });
  }
}