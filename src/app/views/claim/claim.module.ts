import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';

import { ClaimPage } from './claim.page';
import { SharedModule } from 'src/app/shared/shared.module';

const routes: Routes = [{ path: '', component: ClaimPage }];

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, RouterModule.forChild(routes), SharedModule],
  declarations: [ClaimPage]
})
export class ClaimPageModule {}
