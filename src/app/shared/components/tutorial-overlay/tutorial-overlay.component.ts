import {
  Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild
} from '@angular/core';
import { TutorialStep } from 'src/app/services/TutorialService/tutorial';

interface Box { top: number; left: number; width: number; height: number; }

/** Lo que se agranda el foco alrededor del elemento. */
const SPOT_PADDING = 6;
const BUBBLE_MAX_WIDTH = 340;
/** Aire entre el foco y la burbuja, y entre la burbuja y el borde de la pantalla. */
const GAP = 14;
const EDGE = 12;
/** Alto mínimo de la burbuja cuando casi no hay espacio (su texto desplaza por dentro). */
const MIN_BUBBLE_HEIGHT = 150;

export type BubblePlacement = 'top' | 'bottom' | 'center' | 'inside';

/**
 * Dónde va la burbuja respecto al elemento resaltado. Función pura (probada aparte): usa el alto REAL de la burbuja,
 * así nunca tapa el elemento si hay sitio arriba o abajo.
 *  - `bottom`: debajo del elemento; `top`: encima; `inside`: no cabe en ningún lado, va abajo y su texto se desplaza.
 */
export function chooseBubblePlacement(spot: Box, area: { height: number }, bubbleHeight: number): { placement: BubblePlacement; maxHeight: number | null } {
  const below = area.height - (spot.top + spot.height) - EDGE;
  const above = spot.top - EDGE;
  const need = bubbleHeight + GAP;
  if (below >= need) return { placement: 'bottom', maxHeight: null };
  if (above >= need) return { placement: 'top', maxHeight: null };
  // No cabe entera en ningún lado: se usa el lado más amplio y la burbuja se acorta.
  if (below >= above && below - GAP >= MIN_BUBBLE_HEIGHT) return { placement: 'bottom', maxHeight: below - GAP };
  if (above - GAP >= MIN_BUBBLE_HEIGHT) return { placement: 'top', maxHeight: above - GAP };
  return { placement: 'inside', maxHeight: Math.max(MIN_BUBBLE_HEIGHT, area.height - 2 * EDGE) };
}

const frame = () => new Promise<void>(r => requestAnimationFrame(() => r()));

/**
 * Tutorial interactivo: oscurece la pantalla, resalta el elemento con
 * `data-tour="<target>"` de la vista actual y muestra una burbuja con la
 * explicación. Se usa dentro de <ion-content> con slot="fixed".
 *
 * Todo queda quieto: mientras está abierto la página de fondo no se desplaza, el foco y la burbuja no se deslizan entre
 * pasos (solo aparecen) y la posición se mide cuando el elemento ya dejó de moverse.
 */
@Component({
  selector: 'app-tutorial-overlay',
  templateUrl: './tutorial-overlay.component.html',
  styleUrls: ['./tutorial-overlay.component.scss'],
  standalone: false
})
export class TutorialOverlayComponent implements OnChanges, OnDestroy {

  @Input() steps: TutorialStep[] = [];
  @Input() open = false;
  @Output() closed = new EventEmitter<void>();

  @ViewChild('overlay') overlayRef?: ElementRef<HTMLDivElement>;
  @ViewChild('bubble') bubbleRef?: ElementRef<HTMLDivElement>;

  activeSteps: TutorialStep[] = [];
  index = 0;
  ready = false;

  spot: Box | null = null;
  placement: BubblePlacement = 'center';
  bubbleTop: number | null = null;
  bubbleBottom: number | null = null;
  bubbleMaxHeight: number | null = null;
  arrowLeft = 0;

  private timer?: ReturnType<typeof setTimeout>;
  /** Cambia con cada intento de ubicar: si llega otro paso mientras se mide, el intento viejo se descarta. */
  private run = 0;
  private lockedContent: (HTMLElement & { scrollY: boolean }) | null = null;
  private previousScrollY = true;

  constructor(private host: ElementRef<HTMLElement>) {}

  get current(): TutorialStep { return this.activeSteps[this.index]; }
  get isLast(): boolean { return this.index === this.activeSteps.length - 1; }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['open']) {
      if (this.open) this.start();
      else this.unlock();
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
    this.run++;
    this.unlock();
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.open && this.activeSteps.length) void this.locate(false);
  }

  next(): void {
    if (this.isLast) {
      this.finish();
      return;
    }
    this.index++;
    void this.locate(true);
  }

  prev(): void {
    if (this.index === 0) return;
    this.index--;
    void this.locate(true);
  }

  finish(): void {
    clearTimeout(this.timer);
    this.run++;
    this.ready = false;
    this.activeSteps = [];
    this.unlock();
    this.closed.emit();
  }

  private start(): void {
    this.ready = false;
    this.index = 0;
    this.lock();
    // Se espera un ciclo para que la vista pinte los datos recién cargados.
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.activeSteps = this.steps.filter(s => !s.target || this.findTarget(s.target));
      if (!this.activeSteps.length) {
        this.finish();
        return;
      }
      void this.locate(true);
    }, 60);
  }

  // ---------------------------------------------------------------- Bloqueo de la página de fondo

  private contentEl(): (HTMLElement & { scrollY: boolean; getScrollElement?: () => Promise<HTMLElement> }) | null {
    return this.host.nativeElement.closest('ion-content') as any;
  }

  /** Mientras el tutorial está abierto la página de fondo no se desplaza (si no, el foco quedaría fuera de lugar). */
  private lock(): void {
    // El botón flotante de la IA y su chat quedan ocultos: si no, tapan el elemento que se está explicando.
    document.body.classList.add('tour-open');
    const c = this.contentEl();
    if (!c || this.lockedContent) return;
    this.lockedContent = c;
    this.previousScrollY = c.scrollY !== false;
    c.scrollY = false;
  }

  private unlock(): void {
    document.body.classList.remove('tour-open');
    if (!this.lockedContent) return;
    this.lockedContent.scrollY = this.previousScrollY;
    this.lockedContent = null;
  }

  // ---------------------------------------------------------------- Ubicación

  /** Busca solo dentro de la página actual: Ionic deja las anteriores en el DOM. */
  private findTarget(name: string): HTMLElement | null {
    const scope: ParentNode = this.host.nativeElement.closest('.ion-page') || document;
    let el = scope.querySelector<HTMLElement>(`[data-tour="${name}"]`);
    if (!el) return null;

    // Los componentes Angular son "inline" por defecto y miden 0; se usa su primer hijo.
    if (el.getBoundingClientRect().height === 0 && el.firstElementChild) {
      el = el.firstElementChild as HTMLElement;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 ? el : null;
  }

  private async locate(scroll: boolean): Promise<void> {
    clearTimeout(this.timer);
    const run = ++this.run;
    // Se oculta mientras se mueve de un paso a otro: nada se "desliza", solo aparece ya en su sitio.
    this.ready = false;

    const target = this.current?.target ? this.findTarget(this.current.target) : null;
    if (!target) {
      this.spot = null;
      this.placement = 'center';
      this.bubbleMaxHeight = null;
      await frame();
      if (run === this.run) this.ready = true;
      return;
    }

    if (scroll) await this.ensureVisible(target);
    await this.settle(target);
    if (run !== this.run) return;
    this.measure(target);
    // La burbuja se mide con su alto real una vez pintado el texto de este paso.
    await frame();
    if (run !== this.run) return;
    this.measure(target);
    this.ready = true;
  }

  /**
   * Si el elemento no se ve completo, se desplaza la página (de golpe, sin animación) para que quede a la vista y con
   * espacio para la burbuja. Se usa el scroll interno de Ionic; el bloqueo solo frena al usuario, no a esto.
   */
  private async ensureVisible(target: HTMLElement): Promise<void> {
    const content = this.contentEl();
    const overlay = this.overlayRef?.nativeElement;
    if (!content?.getScrollElement || !overlay) return;
    const scroller = await content.getScrollElement();
    const area = overlay.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    const bubbleH = (this.bubbleRef?.nativeElement.offsetHeight ?? 180) + GAP + EDGE;

    const fitsBelow = r.bottom + bubbleH <= area.bottom;
    const fitsAbove = r.top - bubbleH >= area.top;
    const visible = r.top >= area.top + EDGE && r.bottom <= area.bottom - EDGE;
    if (visible && (fitsBelow || fitsAbove)) return;

    // Se sube el elemento hacia arriba (con la burbuja debajo) si cabe; si no, queda centrado.
    const wantTop = r.height + bubbleH <= area.height ? area.top + EDGE + SPOT_PADDING : area.top + (area.height - r.height) / 2;
    scroller.scrollTop += r.top - wantTop;
  }

  /** Espera a que el elemento deje de moverse (scroll o transición de página) antes de medirlo. */
  private async settle(target: HTMLElement): Promise<void> {
    let last = target.getBoundingClientRect();
    let still = 0;
    for (let i = 0; i < 40 && still < 3; i++) {
      await frame();
      const r = target.getBoundingClientRect();
      still = Math.abs(r.top - last.top) < 0.5 && Math.abs(r.left - last.left) < 0.5 && Math.abs(r.height - last.height) < 0.5 ? still + 1 : 0;
      last = r;
    }
  }

  private measure(target: HTMLElement): void {
    const overlay = this.overlayRef?.nativeElement;
    if (!overlay) return;

    // Coordenadas relativas al overlay (no al viewport) por si algún
    // contenedor de Ionic tiene transform durante la transición.
    const area = overlay.getBoundingClientRect();
    const r = target.getBoundingClientRect();

    const spot: Box = {
      top: r.top - area.top - SPOT_PADDING,
      left: r.left - area.left - SPOT_PADDING,
      width: r.width + SPOT_PADDING * 2,
      height: r.height + SPOT_PADDING * 2,
    };
    this.spot = spot;

    // Alto real de la burbuja sin recorte (para decidir arriba o abajo).
    const bubbleEl = this.bubbleRef?.nativeElement;
    const natural = bubbleEl ? this.naturalHeight(bubbleEl) : 190;
    const choice = chooseBubblePlacement(spot, area, natural);
    this.placement = choice.placement;
    this.bubbleMaxHeight = choice.maxHeight;
    this.bubbleTop = null;
    this.bubbleBottom = null;

    if (choice.placement === 'bottom') {
      this.bubbleTop = spot.top + spot.height + GAP;
    } else if (choice.placement === 'top') {
      this.bubbleBottom = area.height - spot.top + GAP;
    } else {
      this.bubbleBottom = EDGE;
    }

    const bubbleWidth = Math.min(area.width - 32, BUBBLE_MAX_WIDTH);
    const bubbleLeft = (area.width - bubbleWidth) / 2;
    const center = spot.left + spot.width / 2 - bubbleLeft;
    this.arrowLeft = Math.min(Math.max(center, 22), bubbleWidth - 22);
  }

  private naturalHeight(el: HTMLElement): number {
    const prev = el.style.maxHeight;
    el.style.maxHeight = 'none';
    const h = el.offsetHeight;
    el.style.maxHeight = prev;
    return h;
  }
}
