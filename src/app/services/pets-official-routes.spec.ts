import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from 'src/environments/environment';
import { PetService } from './PetService/pet';
import { SharedProfileService } from './SharedProfileService/shared-profile';

// Pets (colección 1 dic): las rutas viejas siguen vivas pero están deprecadas; la app usa las oficiales.
describe('Pets · rutas oficiales', () => {
  const base = `${environment.apiUrl}/pets`;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.setItem('userId', 'u1');
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => { http.verify(); localStorage.removeItem('userId'); });

  it('mis mascotas: GET /pets/me (no /pets/user/{id})', () => {
    TestBed.inject(PetService).getPets().subscribe();
    http.expectOne(`${base}/me`).flush([]);
  });

  it('compartidas conmigo: GET /pets/shared/me, sin userId en la URL', () => {
    TestBed.inject(SharedProfileService).getPetsInMyCare().subscribe();
    const req = http.expectOne(`${base}/shared/me`);
    expect(req.request.params.keys().length).toBe(0);
    req.flush([]);
  });

  it('mis invitaciones: GET /pets/invitations/me; aceptar manda {} y la identidad sale del token', () => {
    const svc = TestBed.inject(SharedProfileService);
    svc.getMyPendingInvitations().subscribe();
    http.expectOne(`${base}/invitations/me`).flush([]);
    svc.acceptInvitation('tok').subscribe();
    const req = http.expectOne(`${base}/invitations/tok/accept`);
    expect(req.request.body).toEqual({});
    req.flush({});
  });
});
