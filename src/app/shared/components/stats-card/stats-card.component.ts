import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  template: `
    <mat-card class="hover:shadow-lg transition-shadow cursor-pointer">
      <mat-card-content>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm font-medium">{{title}}</p>
            <h3 class="text-3xl font-bold mt-2" [class]="valueColor">{{value}}</h3>
            <p *ngIf="trend" class="text-sm mt-2" [class]="trendColor">
              <mat-icon class="text-xs align-middle">{{trendIcon}}</mat-icon>
              {{trend}}
            </p>
          </div>
          <div [class]="iconBgColor" class="w-16 h-16 rounded-full flex items-center justify-center">
            <mat-icon [class]="iconColor" class="text-3xl">{{icon}}</mat-icon>
          </div>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    mat-card {
      padding: 1.5rem;
    }
  `]
})
export class StatsCardComponent {
  @Input() title: string = '';
  @Input() value: string | number = 0;
  @Input() icon: string = 'analytics';
  @Input() trend?: string;
  @Input() iconBgColor: string = 'bg-blue-100';
  @Input() iconColor: string = 'text-blue-600';
  @Input() valueColor: string = 'text-gray-800';

  get trendColor(): string {
    if (!this.trend) return '';
    return this.trend.includes('+') ? 'text-green-600' : 'text-red-600';
  }

  get trendIcon(): string {
    if (!this.trend) return '';
    return this.trend.includes('+') ? 'trending_up' : 'trending_down';
  }
}
