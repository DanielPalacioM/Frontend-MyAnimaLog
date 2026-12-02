import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PetService, Pet as PetModel } from 'src/app/services/PetService/pet';
import { ProfileService } from 'src/app/services/ProfileService/profile';

import { MedicalHistorySection, MedicalHistorySummary } from '../../shared/components/medical-history-card/medical-history-card.component';
import { VaccineSummary } from '../../shared/components/vaccine-card/vaccine-card.component';
import { CalendarEvent as PetCalendarEvent } from '../../shared/components/pet-calendar/pet-calendar.component';
import { CalendarEvent as BackendCalendarEvent } from 'src/app/models/calendar-event.model';
import { EVENT_TYPE_DEFAULTS } from 'src/app/models/calendar-event-options';
import { PetDocument } from 'src/app/models/pet-document.model';
import { MedicalHistoryService } from '../../services/MedicalHistoryService/medical-history';
import { VaccineService } from '../../services/VaccineService/vaccine/vaccine';
import { DocumentService } from 'src/app/services/DocumentService/document-service/document-service';
import { CalendarService } from 'src/app/services/CalendarService/calendar';
import { SharedProfileService } from 'src/app/services/SharedProfileService/shared-profile';
import { PetRole } from 'src/app/models/shared-profile.model';
import { TutorialService, TutorialStep } from 'src/app/services/TutorialService/tutorial';
import { PetHealthService } from 'src/app/services/PetHealthService/pet-health';
import { Allergy, HealthSummary } from 'src/app/models/pet-health.model';
import { isActiveAllergy } from 'src/app/shared/utils/pet-health.util';
import { AppointmentService } from 'src/app/services/AppointmentService/appointment';
import { Appointment } from 'src/app/models/appointment.model';
import { confirmedForPet, dateKey } from 'src/app/shared/utils/appointment.util';
import { catchError, forkJoin, of } from 'rxjs';

interface PetStats {
  age: string;
  weight: string;
  gender: string;
  height: string;
}

@Component({
  selector: 'app-pet-profile',
  templateUrl: './pet-profile.page.html',
  styleUrls: ['./pet-profile.page.scss'],
  standalone: false
})
export class PetProfilePage implements OnInit {

  sidebarOpen = false;
  selectedDate: string | null = null;
  showDeleteConfirm = false;
  loading = true;
  loadError = false;
  showPhotoViewer = false;

  tourOpen = false;
  tourSteps: TutorialStep[] = [];


  pet: PetModel | null = null;

  // Rol del usuario sobre esta mascota: OWNER (es suya), EDITOR o VIEWER
  // (se la compartieron). VIEWER solo puede ver. Mientras se resuelve
  // (null) no se muestra ningún botón de edición.
  role: PetRole | null = null;
  get isOwner(): boolean { return this.role === 'OWNER'; }
  get canEdit(): boolean { return this.role === 'OWNER' || this.role === 'EDITOR'; }
  get roleLabel(): string { return this.role === 'EDITOR' ? 'Editor' : 'Solo vista'; }

  userName = '';
  userEmail = '';
  userAvatar = 'assets/images/default-avatar.svg';

  petStats: PetStats = {
    age: '—',
    weight: 'No registrado',
    gender: '—',
    height: 'No registrado',
  };

  historyItems: MedicalHistorySummary[] = [
    { section: 'visits',     label: 'Visitas veterinarias', count: 0, icon: 'assets/images/PetProfiile/VisitasVeterinariasIcon.png' },
    { section: 'treatments', label: 'Tratamientos',         count: 0, icon: 'assets/images/PetProfiile/TratamientosIcon.png' },
    { section: 'lab',        label: 'Lab',                  count: 0, icon: 'assets/images/PetProfiile/LabIcon.png' },
    { section: 'surgeries',  label: 'Cirugías',             count: 0, icon: 'assets/images/PetProfiile/CirugiasIcon.png' },
  ];

  vaccineSummary: VaccineSummary | null = null;

  // Salud de la mascota (servicio Medical): esterilización, alergias y desparasitación.
  // Si el backend todavía no responde, las tarjetas lo dicen en vez de quedar vacías.
  health: HealthSummary | null = null;
  healthUnavailable = false;

  calendarEvents: PetCalendarEvent[] = [];

  documents: PetDocument[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private petService: PetService,
    private profileService: ProfileService,
    private medicalHistoryService: MedicalHistoryService,
    private vaccineService: VaccineService,
    private documentService: DocumentService,
    private calendarService: CalendarService,
    private sharedProfileService: SharedProfileService,
    private tutorialService: TutorialService,
    private petHealth: PetHealthService,
    private appointmentService: AppointmentService
  ) {}

  ngOnInit(): void {
    this.loadUserData();

    const petId = this.route.snapshot.paramMap.get('id');
    if (!petId) {
      this.loadError = true;
      this.loading = false;
      return;
    }
    this.loadPet(petId);
  }

  openPhotoViewer(): void {
  if (this.pet?.imageUrl) {
    this.showPhotoViewer = true;
  }
}

closePhotoViewer(): void {
  this.showPhotoViewer = false;
}

  ionViewWillEnter() {
    const petId = this.route.snapshot.paramMap.get('id');
    if (petId) {
      this.loadPet(petId);
    }
    this.loadUserData();
  }

  private loadUserData(): void {
    this.profileService.getProfile().subscribe({
      next: (profile) => {
        this.userName = profile.username || '';
        this.userEmail = profile.email || '';
        if (profile.profileImageUrl) {
          this.userAvatar = profile.profileImageUrl;
        }
      },
      error: (err) => {
        console.error('❌ Error cargando datos del usuario:', err);
      }
    });
  }

  private loadPet(id: string): void {
    this.loading = true;
    this.petService.getPetById(id).subscribe({
      next: (pet) => {
        this.pet = pet;
        this.loadRole(pet);
        this.petStats = this.buildStats(pet);
        this.loading = false;
        this.loadMedicalHistoryCounts(id);
        this.loadVaccineSummary(id);
        this.loadHealthSummary(id);
        this.loadDocuments(id);
        this.loadCalendarEvents(id);
        this.maybeStartTutorial();
      },
      error: (err) => {
        console.error('❌ Error cargando mascota:', err);
        this.loadError = true;
        this.loading = false;
      }
    });
  }

  private maybeStartTutorial(): void {
    if (this.tourOpen || !this.tutorialService.shouldShow('pet-profile')) return;
    this.tourSteps = this.tutorialService.getSteps('pet-profile');
    this.tourOpen = true;
  }

  onTourClosed(): void {
    this.tutorialService.markSeen('pet-profile');
    this.tourOpen = false;
  }

  private loadRole(pet: PetModel): void {
    const myId = localStorage.getItem('userId') || '';
    if (pet.ownerId && pet.ownerId === myId) {
      this.role = 'OWNER';
      return;
    }
    this.sharedProfileService.getMyRoleForPet(pet.id).subscribe(role => this.role = role);
  }

  private loadDocuments(petId: string): void {
    this.documentService.getDocumentsByPet(petId).subscribe({
      next: (docs) => this.documents = docs,
      error: (err) => console.error('❌ Error cargando documentos:', err)
    });
  }

  private loadCalendarEvents(petId: string): void {
    // Eventos manuales + citas con clínicas que la clínica ya confirmó. Si Calendar falla, quedan los manuales.
    forkJoin({
      manual: this.calendarService.getAllUserEvents(),
      clinic: this.appointmentService.getMine(Date.now(), 30, 180).pipe(
        catchError(err => { console.error('❌ Error cargando citas con clínicas:', err); return of([] as Appointment[]); })
      ),
    }).subscribe({
      next: ({ manual, clinic }) => {
        this.calendarEvents = [
          ...manual.filter(e => e.pet_id === petId).map(e => this.mapToPetCalendarEvent(e)),
          ...confirmedForPet(clinic, petId).map(a => this.clinicToPetCalendarEvent(a)),
        ];
      },
      error: (err) => console.error('❌ Error cargando eventos:', err)
    });
  }

  /** Cita confirmada por la clínica, en el calendario de la mascota (hora de Bogotá, como en "Mis citas"). */
  private clinicToPetCalendarEvent(a: Appointment): PetCalendarEvent {
    const hhmm = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Bogota' });
    return {
      id: `appt:${a.id}`,
      title: a.serviceName || 'Cita en la clínica',
      description: [a.clinicName, a.status === 'CHECKED_IN' ? 'En la clínica' : 'Confirmada por la clínica'].filter(Boolean).join(' · '),
      date: dateKey(a.startsAt),
      time: hhmm(a.startsAt),
      endTime: a.endsAt ? hhmm(a.endsAt) : undefined,
      type: 'VET_APPOINTMENT',
      color: EVENT_TYPE_DEFAULTS.VET_APPOINTMENT?.color || '#4037BE',
      fromClinic: true,
      veterinaryId: a.veterinaryId,
    };
  }

  private ensureUtc(dateStr: string): string {
  // Si ya trae 'Z' o un offset explícito (+hh:mm / -hh:mm), se deja igual.
  if (/[Zz]$/.test(dateStr) || /[+-]\d{2}:\d{2}$/.test(dateStr)) {
    return dateStr;
  }
  return dateStr + 'Z';
}

  private mapToPetCalendarEvent(e: BackendCalendarEvent): PetCalendarEvent {
  const start = new Date(this.ensureUtc(e.start_date));
  const date = this.toLocalDateString(start);
  const time = this.toLocalTimeString(start);

  let endTime: string | undefined;
  if (e.end_date) {
    const end = new Date(this.ensureUtc(e.end_date));
    endTime = this.toLocalTimeString(end);
  }

  return {
    id: e.id,
    title: e.title,
    description: e.description,
    date: date,
    time: time,
    endTime: endTime,
    type: e.event_type,
    color: e.color || EVENT_TYPE_DEFAULTS[e.event_type]?.color || '#4037BE',
  };
}

private toLocalDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

private toLocalTimeString(d: Date): string {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

  private loadVaccineSummary(petId: string): void {
    this.vaccineService.getVaccinesByPet(petId).subscribe({
      next: (vaccines) => {
        if (vaccines.length === 0) {
          this.vaccineSummary = null;
          return;
        }

        const today = new Date();
        const applied = vaccines.filter(v => new Date(v.applicationDate) <= today);

        const upcoming = vaccines
          .filter(v => v.nextDoseDate && new Date(v.nextDoseDate) >= today)
          .sort((a, b) => new Date(a.nextDoseDate!).getTime() - new Date(b.nextDoseDate!).getTime());

        const next = upcoming[0] || null;
        const nextDate = next?.nextDoseDate ? new Date(next.nextDoseDate) : null;
        const daysUntil = nextDate
          ? Math.ceil((nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
          : null;

        this.vaccineSummary = {
          appliedCount: applied.length,
          totalCount: vaccines.length,
          nextVaccineName: next?.name || null,
          nextVaccineDate: nextDate,
          daysUntilNext: daysUntil,
        };
      },
      error: (err) => {
        console.error('❌ Error cargando vacunas:', err);
        this.vaccineSummary = null;
      }
    });
  }

  private loadHealthSummary(petId: string): void {
    this.petHealth.getSummary(petId).subscribe({
      next: (summary) => {
        this.health = summary;
        this.healthUnavailable = false;
      },
      error: (err) => {
        console.error('❌ Error cargando la salud de la mascota:', err);
        this.health = null;
        this.healthUnavailable = true;
      }
    });
  }

  /** Alergia grave vigente: el aviso rojo de arriba del perfil. */
  get severeAllergy(): Allergy | null {
    return this.health?.allergies.find(a => isActiveAllergy(a) && a.severity === 'SEVERE') ?? null;
  }

  goToHealth(): void {
    this.closeSidebar();
    if (!this.pet) return;
    this.router.navigate(['/pet-health', this.pet.id]);
  }

  goToDeworming(): void {
    this.closeSidebar();
    if (!this.pet) return;
    this.router.navigate(['/pet-health', this.pet.id, 'deworming']);
  }

  goToRegisterDeworming(): void {
    if (!this.pet) return;
    this.router.navigate(['/pet-health', this.pet.id, 'deworming', 'new']);
  }

  private loadMedicalHistoryCounts(petId: string): void {
    this.medicalHistoryService.getVisitsByPet(petId).subscribe({
      next: (visits) => {
        this.setCount('visits', visits.length);

        if (visits.length === 0) {
          this.setCount('treatments', 0);
          this.setCount('lab', 0);
          return;
        }

        let treatmentsFound = 0;
        let labsFound = 0;
        let completed = 0;
        const total = visits.length * 2;

        const checkDone = () => {
          completed++;
          if (completed === total) {
            this.setCount('treatments', treatmentsFound);
            this.setCount('lab', labsFound);
          }
        };

        visits.forEach((visit) => {
          this.medicalHistoryService.getTreatmentForVisit(visit.id).subscribe({
            next: (treatment) => {
              treatmentsFound += treatment.length;
              checkDone();
            },
            error: () => checkDone()
          });

          this.medicalHistoryService.getLabResultsByVisit(visit.id).subscribe({
            next: (labs) => {
              labsFound += labs.length;
              checkDone();
            },
            error: () => checkDone()
          });
        });
      },
      error: (err) => console.error('❌ Error contando visitas:', err)
    });

    this.medicalHistoryService.getSurgeriesByPet(petId).subscribe({
      next: (surgeries) => this.setCount('surgeries', surgeries.length),
      error: (err) => console.error('❌ Error contando cirugías:', err)
    });
  }

  private setCount(section: MedicalHistorySection, count: number): void {
    const item = this.historyItems.find(h => h.section === section);
    if (item) item.count = count;
  }

  private buildStats(pet: PetModel): PetStats {
    return {
      age: this.formatAge(pet.ageMonths, pet.birthDate),
      weight: pet.weight != null ? `${pet.weight} kg` : 'No registrado',
      gender: pet.sex === 'MALE' ? 'Macho' : pet.sex === 'FEMALE' ? 'Hembra' : (pet.sex || '—'),
      height: pet.height != null ? `${pet.height} cm` : 'No registrado',
    };
  }

  private formatAge(ageMonths: number | null, birthDate: string): string {
    if (ageMonths !== null && ageMonths !== undefined) {
      if (ageMonths < 12) return `${ageMonths} meses`;
      const years = Math.floor(ageMonths / 12);
      const months = ageMonths % 12;
      return months > 0 ? `${years} años ${months} meses` : `${years} años`;
    }
    if (birthDate) {
      const birth = new Date(birthDate);
      const now = new Date();
      const months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
      return months < 12 ? `${months} meses` : `${Math.floor(months / 12)} años`;
    }
    return '—';
  }

  getPetIconFallback(species: string | undefined): string {
    const speciesMap: { [key: string]: string } = {
      'perro': '🐶',
      'gato': '🐱',
      'loro': '🦜',
      'ave': '🦜',
      'conejo': '🐰',
      'hamster': '🐹',
      'pez': '🐠',
      'reptil': '🦎',
    };
    const key = (species || '').toLowerCase().trim();
    return speciesMap[key] || '🐾';
  }

  getSexColor(sex: string | undefined): string {
    const s = (sex || '').toLowerCase().trim();
    if (s === 'macho' || s === 'male') return '#4A90E2';
    if (s === 'hembra' || s === 'female') return '#FF8FB1';
    return '#CCCCCC';
  }

  toggleSidebar(): void { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar(): void  { this.sidebarOpen = false; }

  onBuscarMascota(): void {
    this.closeSidebar();
    this.router.navigate(['/add-pet']);
  }

  onHome(): void {
    this.closeSidebar();
    this.router.navigateByUrl('/home');
  }

  onFiltrarVacunas(): void {
    this.closeSidebar();
    if (!this.pet) return;
    this.router.navigate(['/vaccine-timeline'], { queryParams: { petId: this.pet.id, filter: true } });
  }

  onPersonasAcceso(): void {
    this.closeSidebar();
    if (!this.pet) return;
    this.router.navigate(['/shared-profiles'], { queryParams: { petId: this.pet.id } });
  }

  onClinicasAcceso(): void {
    this.closeSidebar();
    if (!this.pet) return;
    this.router.navigate(['/pet-clinics', this.pet.id]);
  }

  onAgendarCita(): void {
    this.closeSidebar();
    if (!this.pet) return;
    this.router.navigate(['/calendar/add-event'], { queryParams: { petId: this.pet.id } });
  }

  onEditarInfo(): void {
    this.closeSidebar();
    if (!this.pet) return;
    this.router.navigate(['/pets', this.pet.id, 'edit']);
  }

  onEliminarMascota(): void {
    this.closeSidebar();
    this.showDeleteConfirm = true;
  }

  cancelDelete(): void {
    this.showDeleteConfirm = false;
  }

  confirmDelete(): void {
    this.showDeleteConfirm = false;
    if (!this.pet) return;
    this.petService.deletePet(this.pet.id).subscribe({
      next: () => this.router.navigate(['/home']),
      error: (err) => console.error('❌ Error eliminando mascota:', err)
    });
  }

  onHistorySection(section: MedicalHistorySection): void {
    if (!this.pet) return;
    this.router.navigate(['/medical-history', this.pet.id], { queryParams: { tab: section } });
  }

  goToMedicalHistory(): void {
    if (!this.pet) return;
    this.router.navigate(['/medical-history', this.pet.id]);
  }

  goToRegisterVaccine(): void {
    if (!this.pet) return;
    this.router.navigate(['/register-vaccine'], { queryParams: { petId: this.pet.id } });
  }

  goToVaccineLine(): void {
    if (!this.pet) return;
    this.router.navigate(['/vaccine-timeline'], { queryParams: { petId: this.pet.id } });
  }

  onDateSelected(date: string): void {
    this.selectedDate = date;
  }

  onEditEvent(event: PetCalendarEvent): void {
    // Las citas con la clínica se gestionan en "Mis citas" (cancelar o reprogramar).
    if (event.fromClinic) {
      this.router.navigate(['/vet/appointments'], { queryParams: event.veterinaryId ? { veterinaryId: event.veterinaryId } : {} });
      return;
    }
    this.router.navigate(['/calendar/add-event'], {
      queryParams: { eventId: event.id, petId: this.pet?.id }
    });
  }

  onDeleteEvent(event: PetCalendarEvent): void {
    if (event.fromClinic) return; // no se borra desde aquí: se cancela en "Mis citas"
    this.calendarService.deleteEvent(event.id).subscribe({
      next: () => {
        this.calendarEvents = this.calendarEvents.filter(e => e.id !== event.id);
      },
      error: (err) => console.error('❌ Error eliminando evento:', err)
    });
  }

  onAddCalendarEvent(): void {
    if (!this.pet) return;
    this.router.navigate(['/calendar/add-event'], {
      queryParams: { petId: this.pet.id }
    });
  }

  goToAllDocuments(): void {
    if (!this.pet) return;
    this.router.navigate(['/pets', this.pet.id, 'documents']);
  }

  goToAddDocument(): void {
    if (!this.pet) return;
    this.router.navigate(['/pets', this.pet.id, 'documents', 'upload']);
  }

  onDocClick(doc: PetDocument): void {
    console.log('doc clicked', doc);
  }
  
 
}