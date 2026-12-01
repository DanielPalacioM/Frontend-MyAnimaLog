import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ClaimService } from 'src/app/services/ClaimService/claim';
import { ClaimError, ClaimPreview, ClaimResult, claimErrorText, extractClaimToken } from 'src/app/shared/utils/claim.util';

type Step = 'loading' | 'ready' | 'done' | 'invalid';

/**
 * `/claim/:token`: el dueño abre el enlace (o QR) que le dio la clínica, ve a qué mascota corresponde, lee el aviso de
 * datos personales (Ley 1581) y la reclama. Sin sesión, el guard lo manda al login y vuelve aquí al entrar.
 */
@Component({
  selector: 'app-claim',
  templateUrl: './claim.page.html',
  styleUrls: ['./claim.page.scss'],
  standalone: false
})
export class ClaimPage implements OnInit {
  step: Step = 'loading';
  token = '';
  preview: ClaimPreview | null = null;
  result: ClaimResult | null = null;
  error: { title: string; detail: string } | null = null;
  /** El dueño confirma que leyó el aviso de datos personales. */
  agreed = false;
  busy = false;

  constructor(private route: ActivatedRoute, private router: Router, private claims: ClaimService) {}

  ngOnInit(): void {
    const token = extractClaimToken(this.route.snapshot.paramMap.get('token'));
    if (!token) {
      this.fail({ code: 'CLAIM_TOKEN_INVALID', status: 404 });
      return;
    }
    this.token = token;
    this.loadPreview();
  }

  loadPreview(): void {
    this.step = 'loading';
    this.error = null;
    this.claims.preview(this.token).subscribe({
      next: (p) => { this.preview = p; this.step = 'ready'; },
      error: (e: ClaimError) => this.fail(e),
    });
  }

  get petName(): string { return this.preview?.petName || 'tu mascota'; }
  get canAccept(): boolean { return this.agreed && !this.busy; }

  accept(): void {
    if (!this.canAccept) return;
    this.busy = true;
    this.error = null;
    this.claims.accept(this.token).subscribe({
      next: (r) => { this.busy = false; this.result = r; this.step = 'done'; },
      error: (e: ClaimError) => {
        this.busy = false;
        // Un enlace malo cierra el flujo; un fallo de red o de sesión deja reintentar.
        if (e.code === 'CLAIM_TOKEN_INVALID') this.fail(e);
        else this.error = claimErrorText(e);
      },
    });
  }

  private fail(e: ClaimError): void {
    this.error = claimErrorText(e);
    this.step = e.code === 'CLAIM_TOKEN_INVALID' ? 'invalid' : this.preview ? 'ready' : 'invalid';
  }

  goPet(): void {
    if (this.result?.petId) this.router.navigate(['/pet-profile', this.result.petId]);
    else this.goHome();
  }

  goClinics(): void {
    if (this.result?.petId) this.router.navigate(['/pet-clinics', this.result.petId]);
  }

  goHome(): void { this.router.navigate(['/home']); }
}
