import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { NavbarComponent } from '../navbar/navbar.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatSidenavModule,
    NavbarComponent,
    SidebarComponent
  ],
  template: `
    <div class="h-screen flex flex-col">
      <app-navbar (toggleSidebar)="sidenav.toggle()"></app-navbar>
      
      <mat-sidenav-container class="flex-1">
        <mat-sidenav 
          #sidenav 
          [mode]="sidenavMode"
          [opened]="sidenavOpened"
          class="w-64"
        >
          <app-sidebar></app-sidebar>
        </mat-sidenav>
        
        <mat-sidenav-content class="bg-gray-50">
          <div class="p-6">
            <router-outlet></router-outlet>
          </div>
        </mat-sidenav-content>
      </mat-sidenav-container>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }
    
    mat-sidenav-container {
      height: calc(100vh - 64px);
    }
  `]
})
export class MainLayoutComponent {
  sidenavMode: 'side' | 'over' = 'side';
  sidenavOpened = true;

  constructor() {
    // Detect screen size
    this.checkScreenSize();
    window.addEventListener('resize', () => this.checkScreenSize());
  }

  private checkScreenSize(): void {
    if (window.innerWidth < 768) {
      this.sidenavMode = 'over';
      this.sidenavOpened = false;
    } else {
      this.sidenavMode = 'side';
      this.sidenavOpened = true;
    }
  }
}
