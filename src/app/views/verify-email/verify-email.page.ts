import { Component, ElementRef, QueryList, ViewChildren } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/services/authServices/auth';

// Paso 2 del registro: el backend manda un PIN de 6 dígitos al correo y aquí
// se confirma. Solo se pide la primera vez; después el login entra directo.
@Component({
  selector: 'app-verify-email',
  templateUrl: './verify-email.page.html',
  styleUrls: ['./verify-email.page.scss'],
  standalone: false
})
export class VerifyEmailPage {

  readonly codeLength = 6;
  digits: string[] = Array(this.codeLength).fill('');
  email = '';
  verifying = false;
  errorMessage = '';
  /** Reenviar el código: el backend lo limita a uno cada 60 s. */
  readonly resendCooldown = 60;
  resendLeft = 0;
  resending = false;
  resendMessage = '';
  private timer: ReturnType<typeof setInterval> | null = null;

  @ViewChildren('digitInput') digitInputs!: QueryList<ElementRef<HTMLInputElement>>;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ionViewWillEnter() {
    this.email = this.route.snapshot.queryParamMap.get('email') || '';
    this.digits = Array(this.codeLength).fill('');
    this.errorMessage = '';
    if (!this.email) this.router.navigate(['/register']);
  }

  get code(): string {
    return this.digits.join('');
  }

  get isComplete(): boolean {
    return new RegExp(`^\\d{${this.codeLength}}$`).test(this.code);
  }

  trackByIndex(index: number): number {
    return index;
  }

  onDigitInput(index: number, event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '');

    // Pegar el código completo en cualquier casilla.
    if (value.length > 1) {
      value.slice(0, this.codeLength).split('').forEach((d, i) => this.digits[i] = d);
      this.syncInputs();
      this.focus(Math.min(value.length, this.codeLength) - 1);
      if (this.isComplete) this.verify();
      return;
    }

    this.digits[index] = value;
    input.value = value;
    this.errorMessage = '';
    if (value && index < this.codeLength - 1) this.focus(index + 1);
    if (this.isComplete) this.verify();
  }

  onDigitKeydown(index: number, event: KeyboardEvent) {
    if (event.key === 'Backspace' && !this.digits[index] && index > 0) {
      this.digits[index - 1] = '';
      this.syncInputs();
      this.focus(index - 1);
    }
  }

  verify() {
    if (!this.isComplete || this.verifying) return;
    this.verifying = true;
    this.errorMessage = '';

    this.authService.verifyEmail(this.email, this.code).subscribe({
      next: () => {
        this.verifying = false;
        alert('¡Correo verificado! Ya puedes iniciar sesión.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.verifying = false;
        console.error('❌ Error verificando el código:', err);
        this.errorMessage = err.error?.message || 'El código no es válido o ya expiró.';
        this.digits = Array(this.codeLength).fill('');
        this.syncInputs();
        this.focus(0);
      }
    });
  }

  /** "Reenviar código": si el PIN venció o no llegó. Se bloquea 60 s, igual que el backend. */
  resend() {
    if (this.resending || this.resendLeft > 0 || !this.email) return;
    this.resending = true;
    this.resendMessage = '';
    this.errorMessage = '';
    const done = (msg: string, lock: boolean) => {
      this.resending = false;
      this.resendMessage = msg;
      if (lock) this.startCooldown();
    };
    this.authService.resendVerification(this.email).subscribe({
      next: () => done('Te enviamos un código nuevo. Revisa también la carpeta de spam.', true),
      error: (err) => {
        console.error('❌ Error reenviando el código:', err);
        // 429: todavía no pasa el minuto; se bloquea igual para que no insista.
        if (err?.status === 429) done('Espera un momento antes de pedir otro código.', true);
        else { this.resending = false; this.errorMessage = 'No pudimos reenviar el código. Intenta de nuevo.'; }
      }
    });
  }

  private startCooldown() {
    this.resendLeft = this.resendCooldown;
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.resendLeft = Math.max(0, this.resendLeft - 1);
      if (!this.resendLeft && this.timer) { clearInterval(this.timer); this.timer = null; }
    }, 1000);
  }

  ionViewWillLeave() {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  private syncInputs() {
    this.digitInputs?.forEach((ref, i) => ref.nativeElement.value = this.digits[i]);
  }

  private focus(index: number) {
    setTimeout(() => this.digitInputs?.get(index)?.nativeElement.focus());
  }
}
