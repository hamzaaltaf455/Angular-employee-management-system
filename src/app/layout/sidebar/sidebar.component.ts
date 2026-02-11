import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';
import { MENU_ITEMS } from '../../core/utils/constants';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule
  ],
  template: `
    <mat-nav-list class="h-full bg-white">
      <a 
        mat-list-item 
        *ngFor="let item of filteredMenuItems"
        [routerLink]="item.route"
        routerLinkActive="bg-blue-100 text-blue-600"
        class="my-1 mx-2 rounded hover:bg-gray-100"
      >
        <mat-icon matListItemIcon>{{item.icon}}</mat-icon>
        <span matListItemTitle>{{item.label}}</span>
      </a>
    </mat-nav-list>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }

    .mat-mdc-list-item {
      height: 48px;
    }

    .mat-mdc-list-item .mdc-list-item__content {
      align-items: center;
    }

    .mat-mdc-list-item .mdc-list-item__primary-text {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `]
})
export class SidebarComponent {
  @Input() isOpen = true;
  
  get filteredMenuItems() {
    const userRole = this.authService.userRole;
    if (!userRole) return [];
    
    return MENU_ITEMS.filter(item => item.roles.includes(userRole));
  }

  constructor(private authService: AuthService) {}
}
