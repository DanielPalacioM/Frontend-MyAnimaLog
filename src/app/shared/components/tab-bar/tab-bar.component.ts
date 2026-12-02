import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';

export type TabKey =
  | 'home'
  | 'veterinary'
  | 'shared-profile'
  | 'calendar'
  | 'pet-profile';

interface TabDef {
  key: TabKey;
  label: string;
  icon: string;
  activeIcon: string;
  route: string;
}

@Component({
  selector: 'app-tab-bar',
  templateUrl: './tab-bar.component.html',
  styleUrls: ['./tab-bar.component.scss'],
  standalone: false
})
export class TabBarComponent {

  @Input() activeTab?: TabKey;

  readonly tabs: TabDef[] = [
  {
    key: 'home',
    label: 'Inicio',
    icon: 'Home.png',
    activeIcon: 'Home.png',
    route: '/home'
  },
  {
    key: 'shared-profile',
    label: 'Compartidos',
    icon: 'SharedProfile.png',
    activeIcon: 'SharedProfile.png',
    route: '/shared-profiles'
  },
  {
    key: 'pet-profile',
    label: 'Mascota',
    icon: 'PetProfile.png',
    activeIcon: 'PetProfile.png',
    route: '/pet-profile'
  },
  {
    key: 'calendar',
    label: 'Calendario',
    icon: 'Calendar.png',
    activeIcon: 'Calendar.png',
    route: '/calendar'
  },
  {
    key: 'veterinary',
    label: 'Veterinaria',
    icon: 'Veterinary.png',
    activeIcon: 'Veterinary.png',
    route: '/vet'
  },
];

  constructor(private router: Router) {}

  goTo(route: string): void {
    this.router.navigate([route]);
  }

  isActive(tab: TabDef): boolean {
    if (this.activeTab) {
      return this.activeTab === tab.key;
    }

    return this.router.url.startsWith(tab.route);
  }

  getIcon(tab: TabDef): string {
    return this.isActive(tab)
      ? tab.activeIcon
      : tab.icon;
  }
}