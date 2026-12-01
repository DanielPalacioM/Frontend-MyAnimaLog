import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { ClaimError, ClaimPreview, ClaimResult, parseClaimError } from 'src/app/shared/utils/claim.util';

/**
 * Reclamar una mascota que registró una clínica sin app (`POST /pets/claims/preview` y `/accept`, Pets).
 * El token va en el cuerpo, no en la URL. El dueño es siempre el usuario del token de sesión.
 * Todos los errores salen como `ClaimError`.
 */
@Injectable({ providedIn: 'root' })
export class ClaimService {
  private readonly baseUrl = `${environment.apiUrl}/pets/claims`;

  constructor(private http: HttpClient) {}

  /** Vista previa: nombre y especie de la mascota y la clínica que la registró. Nada del contacto. */
  preview(token: string): Observable<ClaimPreview> {
    return this.http.post<any>(`${this.baseUrl}/preview`, { token }).pipe(
      map(r => ({
        petName: String(r?.petName ?? r?.pet_name ?? ''),
        species: String(r?.species ?? ''),
        veterinaryName: r?.veterinaryName ?? r?.veterinary_name ?? null,
      })),
      this.mapError()
    );
  }

  /** Acepta: la mascota pasa a ser del usuario y se borra el contacto temporal. La clínica conserva el acceso. */
  accept(token: string): Observable<ClaimResult> {
    return this.http.post<any>(`${this.baseUrl}/accept`, { token }).pipe(
      map(r => ({
        petId: String(r?.petId ?? r?.pet_id ?? ''),
        petName: String(r?.petName ?? r?.pet_name ?? ''),
        claimStatus: String(r?.claimStatus ?? r?.claim_status ?? 'CLAIMED'),
      })),
      this.mapError()
    );
  }

  private mapError<T>() {
    return catchError<T, Observable<never>>(err => throwError(() => parseClaimError(err) as ClaimError));
  }
}
