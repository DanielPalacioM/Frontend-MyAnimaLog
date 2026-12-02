import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RegisterPage } from './register.page';
import { RouterModule } from '@angular/router';
import { I18nModule } from '../../i18n/i18n';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,     // <- importante para ngModel
    IonicModule,
    I18nModule,
    RouterModule.forChild([{ path: '', component: RegisterPage }])
  ],
  declarations: [RegisterPage]
})
export class RegisterPageModule {}
