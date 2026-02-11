import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { Router } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { StatsCardComponent } from '../../shared/components/stats-card/stats-card.component';
import { EmployeeService } from '../../core/services/employee.service';
import { DepartmentService } from '../../core/services/department.service';
import { LeaveService } from '../../core/services/leave.service';
import { EmployeeStatus, LeaveStatus } from '../../core/models';
import { groupBy, formatDate } from '../../core/utils/helpers';
import { CHART_COLORS } from '../../core/utils/constants';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    BaseChartDirective,
    StatsCardComponent
  ],
  template: `
    <div class="space-y-6">
      <h1 class="text-3xl font-bold text-gray-800">Dashboard</h1>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <app-stats-card
          title="Total Employees"
          [value]="stats.totalEmployees"
          icon="people"
          iconBgColor="bg-blue-100"
          iconColor="text-blue-600"
        ></app-stats-card>

        <app-stats-card
          title="Active Employees"
          [value]="stats.activeEmployees"
          icon="person_check"
          iconBgColor="bg-green-100"
          iconColor="text-green-600"
        ></app-stats-card>

        <app-stats-card
          title="On Leave"
          [value]="stats.onLeave"
          icon="event_busy"
          iconBgColor="bg-yellow-100"
          iconColor="text-yellow-600"
        ></app-stats-card>

        <app-stats-card
          title="Pending Leaves"
          [value]="stats.pendingLeaves"
          icon="pending_actions"
          iconBgColor="bg-purple-100"
          iconColor="text-purple-600"
        ></app-stats-card>
      </div>

      <!-- Charts Row -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Department Distribution -->
        <mat-card>
          <mat-card-header>
            <mat-card-title>Employee Distribution by Department</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="h-64">
              <canvas baseChart
                [data]="pieChartData"
                [type]="'pie'"
                [options]="pieChartOptions"
              ></canvas>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Salary by Position -->
        <mat-card>
          <mat-card-header>
            <mat-card-title>Average Salary by Position (Top 5)</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="h-64">
              <canvas baseChart
                [data]="barChartData"
                [type]="'bar'"
                [options]="barChartOptions"
              ></canvas>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Activity Feed and Quick Actions -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Recent Employees -->
        <mat-card class="lg:col-span-2">
          <mat-card-header>
            <mat-card-title>Recent Joinings</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <mat-list>
              <mat-list-item *ngFor="let emp of recentEmployees">
                <img matListItemAvatar [src]="emp.avatar" [alt]="emp.firstName">
                <span matListItemTitle>{{emp.firstName}} {{emp.lastName}}</span>
                <span matListItemLine>{{emp.position}} - {{emp.department}}</span>
                <span matListItemMeta class="text-sm text-gray-500">{{formatDate(emp.joiningDate)}}</span>
              </mat-list-item>
            </mat-list>
          </mat-card-content>
        </mat-card>

        <!-- Quick Actions -->
        <mat-card>
          <mat-card-header>
            <mat-card-title>Quick Actions</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="space-y-2">
              <button mat-raised-button color="primary" class="w-full" (click)="navigate('/employees/add')">
                <mat-icon>person_add</mat-icon>
                Add Employee
              </button>
              <button mat-raised-button color="accent" class="w-full" (click)="navigate('/attendance')">
                <mat-icon>event_available</mat-icon>
                Mark Attendance
              </button>
              <button mat-raised-button class="w-full" (click)="navigate('/leave')">
                <mat-icon>event_busy</mat-icon>
                Apply Leave
              </button>
              <button mat-raised-button class="w-full" (click)="navigate('/departments')">
                <mat-icon>business</mat-icon>
                Manage Departments
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: []
})
export class DashboardComponent implements OnInit {
  stats = {
    totalEmployees: 0,
    activeEmployees: 0,
    onLeave: 0,
    pendingLeaves: 0
  };

  recentEmployees: any[] = [];
  
  pieChartData!: ChartConfiguration<'pie'>['data'];
  pieChartOptions: ChartConfiguration<'pie'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      }
    }
  };

  barChartData!: ChartConfiguration<'bar'>['data'];
  barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  constructor(
    private employeeService: EmployeeService,
    private departmentService: DepartmentService,
    private leaveService: LeaveService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadCharts();
    this.loadRecentEmployees();
  }

  loadStats(): void {
    const employees = this.employeeService.getAllEmployees();
    const leaves = this.leaveService.getAllLeaves();

    this.stats = {
      totalEmployees: employees.length,
      activeEmployees: this.employeeService.getCountByStatus(EmployeeStatus.ACTIVE),
      onLeave: this.employeeService.getCountByStatus(EmployeeStatus.ON_LEAVE),
      pendingLeaves: this.leaveService.getLeavesByStatus(LeaveStatus.PENDING).length
    };
  }

  loadCharts(): void {
    const employees = this.employeeService.getAllEmployees();
    
    // Department distribution
    const deptGroups = groupBy(employees, 'department');
    const deptLabels = Object.keys(deptGroups);
    const deptData = deptLabels.map(dept => deptGroups[dept].length);

    this.pieChartData = {
      labels: deptLabels,
      datasets: [{
        data: deptData,
        backgroundColor: CHART_COLORS
      }]
    };

    // Salary by position
    const positionGroups = groupBy(employees, 'position');
    const positionSalaries = Object.entries(positionGroups)
      .map(([position, emps]) => ({
        position,
        avgSalary: (emps as any[]).reduce((sum: number, e: any) => sum + e.salary, 0) / (emps as any[]).length
      }))
      .sort((a, b) => b.avgSalary - a.avgSalary)
      .slice(0, 5);

    this.barChartData = {
      labels: positionSalaries.map(p => p.position),
      datasets: [{
        label: 'Average Salary',
        data: positionSalaries.map(p => p.avgSalary),
        backgroundColor: CHART_COLORS[0]
      }]
    };
  }

  loadRecentEmployees(): void {
    const employees = this.employeeService.getAllEmployees();
    this.recentEmployees = employees
      .sort((a: any, b: any) => new Date(b.joiningDate).getTime() - new Date(a.joiningDate).getTime())
      .slice(0, 5);
  }

  formatDate(date: string): string {
    return formatDate(date);
  }

  navigate(path: string): void {
    this.router.navigate([path]);
  }
}
