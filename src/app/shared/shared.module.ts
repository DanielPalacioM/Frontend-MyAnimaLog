import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { InputComponent } from './components/input/input.component';
import { AvatarComponent } from './components/avatar/avatar.component';
import { MenuItemComponent } from './components/menu-item/menu-item.component';
import { TabBarComponent } from './components/tab-bar/tab-bar.component';
import { UpdateUsernameModalComponent } from './components/update-username-modal/update-username-modal.component';
import { PetCardComponent } from './components/pet-card/pet-card.component';
import { CalendarWidgetComponent } from './components/calendar-widget/calendar-widget.component';
import { PromoBannerComponent } from './components/promo-banner/promo-banner.component';
import { BottomSheetComponent } from './components/bottom-sheet/bottom-sheet.component';
import { LanguageSelectorComponent } from './components/language-selector/language-selector.component';
import { NotificationCardComponent } from './components/notification-card/notification-card.component';
import { DatePipe } from '@angular/common';
import { I18nModule } from '../i18n/i18n';
import { PetCalendarComponent } from './components/pet-calendar/pet-calendar.component';
import { MedicalHistoryCardComponent } from './components/medical-history-card/medical-history-card.component';
import { PetStatsCardComponent } from './components/pet-stats-card/pet-stats-card.component';
import { VaccineCardComponent } from './components/vaccine-card/vaccine-card.component';
import { DocumentsSectionComponent } from './components/documents-section/documents-section.component';
import { VaccineTimelineCardComponent } from './components/vaccine-timeline-card/vaccine-timeline-card.component';
import { DatePickerFieldComponent } from './components/date-picker-field/date-picker-field.component';
import { VisitPickerFieldComponent } from './components/visit-picker-field/visit-picker-field.component';
import { TutorialOverlayComponent } from './components/tutorial-overlay/tutorial-overlay.component';
import { TutorialGalleryComponent } from './components/tutorial-gallery/tutorial-gallery.component';

import { VetAvatarComponent } from './components/vet-avatar/vet-avatar.component';
import { QrScannerComponent } from './components/qr-scanner/qr-scanner.component';
import { AiFabComponent } from './components/ai-fab/ai-fab.component';
import { AiActionCardComponent } from './components/ai-action-card/ai-action-card.component';
import { AiMiniChatComponent } from './components/ai-mini-chat/ai-mini-chat.component';
import { AiDockComponent } from './components/ai-dock/ai-dock.component';
import { PreventionCardComponent } from './components/prevention-card/prevention-card.component';
import { HealthCardComponent } from './components/health-card/health-card.component';
import { HomeGreetingComponent } from './components/home-greeting/home-greeting.component';
import { MascotComponent } from './components/mascot/mascot.component';

import { ImgFallbackDirective } from './directives/img-fallback.directive';

@NgModule({
  declarations: [
    ImgFallbackDirective,
    DatePickerFieldComponent,
    VisitPickerFieldComponent,
    InputComponent,
    AvatarComponent,
    MenuItemComponent,
    TabBarComponent,
    UpdateUsernameModalComponent,
    PetCardComponent,
    CalendarWidgetComponent,
    PromoBannerComponent,
    BottomSheetComponent,
    LanguageSelectorComponent,
    NotificationCardComponent,
    PetCalendarComponent,
    MedicalHistoryCardComponent,
    PetStatsCardComponent,
    VaccineCardComponent,
    DocumentsSectionComponent,
    VaccineTimelineCardComponent,
    TutorialOverlayComponent,
    TutorialGalleryComponent,
    VetAvatarComponent,
    QrScannerComponent,
    AiFabComponent,
    AiActionCardComponent,
    AiMiniChatComponent,
    AiDockComponent,
    PreventionCardComponent,
    HealthCardComponent,
    HomeGreetingComponent,
    MascotComponent
  ],
  imports: [
    I18nModule,
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule,
  ],
  exports: [
    I18nModule,
    ImgFallbackDirective,
    DatePickerFieldComponent,
    VisitPickerFieldComponent,
    InputComponent,
    AvatarComponent,
    MenuItemComponent,
    TabBarComponent,
    UpdateUsernameModalComponent,
    PetCardComponent,
    CalendarWidgetComponent,
    PromoBannerComponent,
    BottomSheetComponent,
    LanguageSelectorComponent,
    NotificationCardComponent,
    DatePipe,
    PetCalendarComponent,
    MedicalHistoryCardComponent,
    PetStatsCardComponent,
    VaccineCardComponent,
    DocumentsSectionComponent,
    VaccineTimelineCardComponent,
    TutorialOverlayComponent,
    TutorialGalleryComponent,
    VetAvatarComponent,
    QrScannerComponent,
    AiFabComponent,
    AiActionCardComponent,
    AiMiniChatComponent,
    AiDockComponent,
    PreventionCardComponent,
    HealthCardComponent,
    HomeGreetingComponent,
    MascotComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SharedModule {}