import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map, retry, switchMap } from 'rxjs/operators';
import { AppNotification } from 'src/app/shared/components/notification-card/notification-card.component';
import { NotificationService } from 'src/app/services/NotificationService/notification';
import { PetService, Pet } from 'src/app/services/PetService/pet';
import { ProfileService } from 'src/app/services/ProfileService/profile';
import { SharedProfileService } from 'src/app/services/SharedProfileService/shared-profile';
import { AppNotificationDto } from 'src/app/models/notification.model';
import { PetInvitation } from 'src/app/models/shared-profile.model';
import { dedupeByContent, humanizeNotification, isNoiseNotification } from 'src/app/shared/utils/notification-text.util';
import { DaySection, NotifKind, PetRef, groupByDay, notificationKind, relativeTime } from 'src/app/shared/utils/notification-view.util';

// Prefijo para distinguir las tarjetas que salen de invitaciones pendientes
// (GET /pets/invitations/pending) de las notificaciones normales.
const INVITATION_PREFIX = 'inv:';

/** Notificación lista para pintar: texto legible + ícono, color y destino. */
export type NotifView = AppNotification & { kind: NotifKind };

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.page.html',
  styleUrls: ['./notifications.page.scss'],
  standalone: false
})
export class NotificationsPage implements OnInit {

  notifications: NotifView[] = [];
  filter: 'all' | 'unread' = 'all';
  loading = false;
  loadError = false;
  /** Ya se cargó al menos una vez (para no mostrar el estado vacío antes de tiempo). */
  loaded = false;
  busyInvitation: string | null = null;

  // "Ver más" al estilo Gmail: se muestran de a poco (pueden ser cientos).
  readonly pageSize = 20;
  visibleCount = this.pageSize;

  private pets: PetRef[] = [];

  constructor(
    private router: Router,
    private notificationService: NotificationService,
    private petService: PetService,
    private sharedProfileService: SharedProfileService,
    private profileService: ProfileService
  ) {}

  ngOnInit() {
    this.loadNotifications();
  }

  // Se vuelve a cargar cada vez que se entra a la vista (Ionic).
  ionViewWillEnter() {
    if (this.loaded) this.loadNotifications();
  }

  refresh(ev: any) {
    this.loadNotifications(() => ev?.target?.complete?.());
  }

  loadNotifications(done?: () => void) {
    this.loading = !this.loaded;

    forkJoin({
      // Reintenta una vez antes de rendirse; si falla, se conserva lo que ya había en pantalla.
      notifications: this.notificationService.getNotifications().pipe(
        retry(1),
        catchError((err) => {
          console.error('❌ Error cargando notificaciones (se conserva lo que había en pantalla):', err);
          this.loadError = true;
          return of(null);
        })
      ),
      myPets: this.petService.getPets().pipe(catchError(() => of([]))),
      petsInCare: this.sharedProfileService.getPetsInMyCare().pipe(catchError(() => of([]))),
      // El backend guarda la invitación solo con el email y no crea una notificación para el invitado.
      invitations: this.sharedProfileService.getMyPendingInvitations().pipe(
        catchError((err) => {
          console.error('❌ Error cargando invitaciones pendientes:', err);
          return of([] as PetInvitation[]);
        })
      )
    }).subscribe(({ notifications, myPets, petsInCare, invitations }) => {
      this.loading = false;
      this.loaded = true;
      done?.();
      if (notifications === null) return;
      this.loadError = false;

      const idToName = new Map<string, string>();
      [...myPets, ...petsInCare].forEach(p => idToName.set(p.id, p.name));
      this.pets = [...idToName.entries()].map(([id, name]) => ({ id, name }));

      const mapped = notifications
        .filter(n => !isNoiseNotification(n))
        .map(n => this.toView(n, idToName));

      const { deduped, redundantIds } = dedupeByContent(mapped);
      const invitationCards = invitations.map(i => this.invitationToView(i, idToName));
      this.notifications = [...invitationCards, ...deduped];
      invitations.forEach(i => this.enrichInvitation(i));
      this.visibleCount = this.pageSize;

      // Las copias exactas que estaban sin leer se marcan leídas para que no inflen el contador del Home.
      const unreadRedundantIds = redundantIds.filter(id => mapped.find(n => n.id === id && !n.isRead));
      // El backend crea una notificación por cada inicio de sesión: no se muestran y tampoco deben contar.
      const noiseUnread = notifications.filter(n => !n.read && isNoiseNotification(n)).map(n => n.id);
      const toClear = [...unreadRedundantIds, ...noiseUnread];
      if (toClear.length) {
        this.notificationService.markManyAsRead(toClear).subscribe({
          error: (err) => console.error('❌ No se pudieron limpiar notificaciones repetidas:', err)
        });
      }
    });
  }

  private toView(n: AppNotificationDto, idToName: Map<string, string>): NotifView {
    const { title, message } = humanizeNotification(n, idToName);
    return {
      id: n.id,
      type: n.type,
      title,
      message,
      date: new Date(n.sendAt || n.createdAt),
      isRead: n.read,
      kind: notificationKind({ type: n.type, title: n.title, message: n.message }, [...idToName.entries()].map(([id, name]) => ({ id, name }))),
    };
  }

  private invitationToView(i: PetInvitation, idToName: Map<string, string>): NotifView {
    const petName = i.petName || idToName.get(i.petId);
    return {
      // Se guarda el token (no el id): es lo que piden accept/reject.
      id: INVITATION_PREFIX + i.token,
      type: 'PET_INVITATION',
      ...this.invitationTexts(petName, i.ownerName, i.accessRole),
      date: i.createdAt ? new Date(i.createdAt) : new Date(),
      isRead: false,
      actions: 'invitation',
      petImageUrl: i.petImageUrl ?? null,
      senderName: i.ownerName,
      senderAvatarUrl: i.ownerAvatarUrl ?? null,
      kind: notificationKind({ type: 'PET_INVITATION', title: '', message: '' }),
    };
  }

  private invitationTexts(petName: string | undefined, senderName: string | undefined, role: string) {
    const roleText = role === 'EDITOR' ? 'puede registrar datos' : 'solo puede ver';
    const who = senderName || 'Alguien';
    return {
      title: petName ? `Te invitaron a cuidar a ${petName}` : 'Te invitaron a cuidar una mascota',
      message: `${who} te invitó a cuidar a ${petName || 'su mascota'}: ${roleText}.`
    };
  }

  // Completa la tarjeta con lo que la invitación no trae: nombre y foto de la mascota y de quien invita.
  private enrichInvitation(i: PetInvitation) {
    const needPet = !i.petName || !i.petImageUrl || !i.ownerId;
    const pet$ = needPet
      ? this.petService.getPetById(i.petId).pipe(catchError(() => of(null as Pet | null)))
      : of(null as Pet | null);

    pet$.pipe(
      switchMap(pet => {
        const ownerId = i.ownerId || pet?.ownerId || '';
        const owner$ = i.ownerName
          ? of({ id: ownerId, username: i.ownerName, avatarUrl: i.ownerAvatarUrl ?? null })
          : this.profileService.getUserById(ownerId).pipe(catchError(() => of(null)));
        return owner$.pipe(map(owner => ({ pet, owner })));
      })
    ).subscribe(({ pet, owner }) => {
      const id = INVITATION_PREFIX + i.token;
      const petName = i.petName || pet?.name;
      const senderName = owner?.username || undefined;
      this.notifications = this.notifications.map(n => n.id !== id ? n : {
        ...n,
        ...this.invitationTexts(petName, senderName, i.accessRole),
        petImageUrl: i.petImageUrl || pet?.imageUrl || null,
        senderName,
        senderAvatarUrl: owner?.avatarUrl ?? null
      });
    });
  }

  isInvitation(n: { id: string }): boolean {
    return n.id.startsWith(INVITATION_PREFIX);
  }

  // ---------- Lo que se pinta ----------

  get invitations(): NotifView[] {
    return this.notifications.filter(n => this.isInvitation(n));
  }

  private get list(): NotifView[] {
    return this.notifications
      .filter(n => !this.isInvitation(n))
      .filter(n => this.filter === 'all' || !n.isRead)
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  get sections(): DaySection<NotifView>[] {
    return groupByDay(this.list.slice(0, this.visibleCount));
  }

  get hasMore(): boolean {
    return this.list.length > this.visibleCount;
  }

  get unreadCount(): number {
    return this.notifications.filter(n => !n.isRead && !this.isInvitation(n)).length;
  }

  get isEmpty(): boolean {
    return !this.invitations.length && !this.list.length;
  }

  timeOf(n: NotifView): string {
    return relativeTime(n.date);
  }

  setFilter(f: 'all' | 'unread') {
    this.filter = f;
    this.visibleCount = this.pageSize;
  }

  loadMore() {
    this.visibleCount += this.pageSize;
  }

  trackById(_: number, n: NotifView) { return n.id; }

  // ---------- Acciones ----------

  /** Tocar: se marca leída y, si tiene a dónde ir (vacunas, citas, calendario…), se abre. */
  open(n: NotifView) {
    this.markRead(n);
    const t = n.kind.target;
    if (t) this.router.navigate(t.route, t.queryParams ? { queryParams: t.queryParams } : {});
  }

  markRead(n: NotifView) {
    if (n.isRead || this.isInvitation(n)) return;
    this.setRead([n.id], true);
    this.notificationService.markAsRead(n.id).subscribe({
      error: (err) => {
        console.error('❌ Error marcando notificación como leída:', err);
        this.setRead([n.id], false);
      }
    });
  }

  markAllAsRead() {
    const unread = this.notifications.filter(n => !n.isRead && !this.isInvitation(n)).map(n => n.id);
    if (!unread.length) return;
    this.setRead(unread, true);
    this.notificationService.markManyAsRead(unread).subscribe({
      next: (results) => {
        const failed = results.filter(r => !r.ok).map(r => r.id);
        if (failed.length) {
          console.error(`❌ No se pudieron marcar ${failed.length} notificaciones, se revierten esas:`, failed);
          this.setRead(failed, false);
        }
      },
      error: (err) => console.error('❌ Error marcando todas como leídas:', err)
    });
  }

  private setRead(ids: string[], read: boolean) {
    const set = new Set(ids);
    this.notifications = this.notifications.map(n => set.has(n.id) ? { ...n, isRead: read } : n);
  }

  respondInvitation(n: NotifView, accept: boolean) {
    if (!this.isInvitation(n) || this.busyInvitation) return;
    const token = n.id.slice(INVITATION_PREFIX.length);
    this.busyInvitation = n.id;
    const request$ = accept
      ? this.sharedProfileService.acceptInvitation(token)
      : this.sharedProfileService.rejectInvitation(token);

    request$.subscribe({
      next: () => {
        this.busyInvitation = null;
        this.notifications = this.notifications.filter(x => x.id !== n.id);
        this.notificationService.refreshUnreadCount();
        if (accept) this.router.navigate(['/shared-profiles']);
      },
      error: (err) => {
        this.busyInvitation = null;
        console.error(`❌ Error ${accept ? 'aceptando' : 'rechazando'} invitación:`, err);
        alert(`No se pudo ${accept ? 'aceptar' : 'rechazar'} la invitación. Intenta de nuevo.`);
      }
    });
  }

  goBack() {
    this.router.navigate(['/home']);
  }
}
