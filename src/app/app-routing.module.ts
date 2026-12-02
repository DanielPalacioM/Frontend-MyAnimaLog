import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { sharedProfilesIntroGuard } from './guards/shared-profiles-intro.guard';
import { claimGuard } from './guards/vet-link.guard';
import { authGuard, guestGuard } from './guards/session.guard';

const routes: Routes = [
  {
    path: 'home',
    loadChildren: () => import('./views/home/home.module').then( m => m.HomePageModule)
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadChildren: () => import('./views/login/login.module').then( m => m.LoginPageModule)
  },

  {
    path: 'register',
    loadChildren: () => import('./views/register/register.module').then( m => m.RegisterPageModule)
  },
  {
    path: 'verify-email',
    loadChildren: () => import('./views/verify-email/verify-email.module').then( m => m.VerifyEmailPageModule)
  },
  {
    path: 'reset-password',
    loadChildren: () => import('./views/reset-password/reset-password.module').then( m => m.ResetPasswordPageModule)
  },
  {
    path: 'reset-password/:token',
    loadChildren: () => import('./views/reset-password/reset-password.module').then( m => m.ResetPasswordPageModule)
  },
  {
    path: 'recover-password',
    loadChildren: () => import('./views/recover-password/recover-password.module').then( m => m.RecoverPasswordPageModule)
  },

  {
    path: 'profile',
    loadChildren: () => import('./views/profile/profile.module').then( m => m.ProfilePageModule)
  },
  {
    path: 'notifications',
    loadChildren: () => import('./views/notifications/notifications.module').then( m => m.NotificationsPageModule)
  },
  {
    path: 'shared-profiles',
    canActivate: [sharedProfilesIntroGuard],
    loadChildren: () => import('./views/shared-profiles/shared-profiles.module').then( m => m.SharedProfilesPageModule)
  },
  {
    path: 'shared-profiles-home',
    loadChildren: () => import('./views/shared-profiles-home/shared-profiles-home.module').then( m => m.SharedProfilesHomePageModule)
  },
  {
  path: 'pet-profile/:id',
  loadChildren: () => import('./views/pet-profile/pet-profile.module').then( m => m.PetProfilePageModule)
},
  {
  path: 'add-pet',
  loadChildren: () => import('./views/add-pet/add-pet-module').then(m => m.AddPetModule)
},

{
    path: 'pets/:id/edit',
    loadChildren: () => import('./views/add-pet/add-pet-module').then(m => m.AddPetModule)
  },
  {
  path: 'register-vaccine',
  loadChildren: () => import('./views/register-vaccine/register-vaccine-module').then(m => m.RegisterVaccineModule)
},
{
  path: 'vaccine-timeline',
  loadChildren: () => import('./views/vaccine-timeline/vaccine-timeline-module').then(m => m.VaccineTimelineModule)
},
  
  {
    path: 'vaccine-info/:id',
    loadChildren: () => import('./views/vaccine-info/vaccine-info.module').then( m => m.VaccineInfoPageModule)
  },
  {
    path: 'medical-history/:petId',
    loadChildren: () => import('./views/medical-history/medical-history/medical-history.module').then( m => m.MedicalHistoryPageModule)
  },
  {
    path: 'add-record/:petId',
    loadChildren: () => import('./views/medical-history/add-record/add-record.module').then( m => m.AddRecordPageModule)
  },
  {
    path: 'add-surgery/:petId',
    loadChildren: () => import('./views/medical-history/add-surgery/add-surgery.module').then( m => m.AddSurgeryPageModule)
  },
  {
    path: 'add-consultation/:petId',
    loadChildren: () => import('./views/medical-history/add-consultation/add-consultation.module').then( m => m.AddConsultationPageModule)
  },
  {
    path: 'add-treatment/:petId',
    loadChildren: () => import('./views/medical-history/add-treatment/add-treatment.module').then( m => m.AddTreatmentPageModule)
  },
  {
    path: 'add-lab/:petId',
    loadChildren: () => import('./views/medical-history/add-lab/add-lab.module').then( m => m.AddLabPageModule)
  },
  {
  path: 'pets/:petId/documents',
  loadChildren: () => import('./views/documents/document-list/document-list.module').then(m => m.DocumentListPageModule)
},
{
  path: 'pets/:petId/documents/upload',
  loadChildren: () => import('./views/documents/upload-document/upload-document.module').then(m => m.UploadDocumentPageModule)
},
{
  path: 'pets/:petId/documents/:docId',
  loadChildren: () => import('./views/documents/document-info/document-info.module').then(m => m.DocumentInfoPageModule)
},
  {
    path: 'document-list',
    loadChildren: () => import('./views/documents/document-list/document-list.module').then( m => m.DocumentListPageModule)
  },
  {
    path: 'upload-document',
    loadChildren: () => import('./views/documents/upload-document/upload-document.module').then( m => m.UploadDocumentPageModule)
  },
  {
    path: 'document-info',
    loadChildren: () => import('./views/documents/document-info/document-info.module').then( m => m.DocumentInfoPageModule)
  },
  {
    path: 'calendar',
    loadChildren: () => import('./views/calendar/calendar.module').then( m => m.CalendarPageModule)
  },
  {
    // Enlace/QR que la clínica le da al dueño para reclamar la mascota que registró sin app.
    path: 'claim/:token',
    canActivate: [claimGuard],
    loadChildren: () => import('./views/claim/claim.module').then( m => m.ClaimPageModule)
  },
  {
    path: 'maps',
    loadChildren: () => import('./views/maps/maps.module').then( m => m.MapsPageModule)
  },
  {
    path: 'ia',
    loadChildren: () => import('./views/ai-chat/ai-chat.module').then( m => m.AiChatPageModule)
  },
  {
    path: 'pet-clinics/:id',
    loadChildren: () => import('./views/pet-clinics/pet-clinics.module').then( m => m.PetClinicsPageModule)
  },
  {
    // Salud de la mascota (esterilización y alergias), `deworming` y `deworming/new`.
    path: 'pet-health/:petId',
    loadChildren: () => import('./views/pet-health/pet-health.module').then( m => m.PetHealthModule)
  },
  {
    path: 'vet',
    loadChildren: () => import('./views/vet/vet.module').then( m => m.VetPageModule)
  },



  

  
  // Cualquier ruta desconocida vuelve al login en vez de quedar en negro.
  {
    path: '**',
    redirectTo: 'login'
  }
];

// Pantallas públicas: no piden sesión. Todo lo demás exige sesión guardada (ver guards/session.guard.ts).
// `vet` queda fuera: su ruta `vet/link` guarda el código de la clínica antes de mandar al login (vetLinkGuard).
const PUBLIC_PATHS = ['', 'login', 'register', 'verify-email', 'recover-password', 'reset-password', 'reset-password/:token', 'claim/:token', 'vet', '**'];
routes.forEach(r => {
  if (!PUBLIC_PATHS.includes(r.path ?? '') && !r.redirectTo) r.canActivate = [...(r.canActivate ?? []), authGuard];
});

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
