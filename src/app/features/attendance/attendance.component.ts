import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { AttendanceService } from '../../core/services/attendance.service';
import { EmployeeService } from '../../core/services/employee.service';
import { Attendance, AttendanceStatus } from '../../core/models';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  template: `
    <div class="space-y-6">
      <h1 class="text-3xl font-bold text-gray-800">Attendance Management</h1>

      <!-- Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <mat-card>
          <mat-card-content class="text-center">
            <p class="text-gray-600">Total Records</p>
            <h3 class="text-3xl font-bold text-blue-600">{{stats.total}}</h3>
          </mat-card-content>
        </mat-card>
        <mat-card>
          <mat-card-content class="text-center">
            <p class="text-gray-600">Present</p>
            <h3 class="text-3xl font-bold text-green-600">{{stats.present}}</h3>
          </mat-card-content>
        </mat-card>
        <mat-card>
          <mat-card-content class="text-center">
            <p class="text-gray-600">Absent</p>
            <h3 class="text-3xl font-bold text-red-600">{{stats.absent}}</h3>
          </mat-card-content>
        </mat-card>
        <mat-card>
          <mat-card-content class="text-center">
            <p class="text-gray-600">Attendance Rate</p>
            <h3 class="text-3xl font-bold text-purple-600">{{stats.attendanceRate}}%</h3>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Date Filter -->
      <mat-card>
        <mat-card-content>
          <mat-form-field class="w-full md:w-64" appearance="outline">
            <mat-label>Select Date</mat-label>
            <input matInput [matDatepicker]="picker" [(ngModel)]="selectedDate" (ngModelChange)="loadAttendance()">
            <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
            <mat-datepicker #picker></mat-datepicker>
          </mat-form-field>
        </mat-card-content>
      </mat-card>

      <!-- Attendance Table -->
      <mat-card>
        <table mat-table [dataSource]="attendanceRecords" class="w-full">
          <ng-container matColumnDef="employee">
            <th mat-header-cell *matHeaderCellDef> Employee </th>
            <td mat-cell *matCellDef="let record">
              <div class="flex items-center gap-2">
                <img [src]="getEmployee(record.employeeId)?.avatar" class="w-10 h-10 rounded-full">
                <span>{{getEmployee(record.employeeId)?.firstName}} {{getEmployee(record.employeeId)?.lastName}}</span>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="employeeId">
            <th mat-header-cell *matHeaderCellDef> ID </th>
            <td mat-cell *matCellDef="let record"> {{record.employeeId}} </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef> Status </th>
            <td mat-cell *matCellDef="let record">
              <span [class]="getStatusClass(record.status)" class="px-3 py-1 rounded-full text-sm">
                {{record.status}}
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="checkIn">
            <th mat-header-cell *matHeaderCellDef> Check In </th>
            <td mat-cell *matCellDef="let record"> {{record.checkInTime || 'N/A'}} </td>
          </ng-container>

          <ng-container matColumnDef="checkOut">
            <th mat-header-cell *matHeaderCellDef> Check Out </th>
            <td mat-cell *matCellDef="let record"> {{record.checkOutTime || 'N/A'}} </td>
          </ng-container>

          <ng-container matColumnDef="hours">
            <th mat-header-cell *matHeaderCellDef> Hours </th>
            <td mat-cell *matCellDef="let record"> {{record.workingHours || 0}}h </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>
      </mat-card>
    </div>
  `
})
export class AttendanceComponent implements OnInit {
  attendanceRecords: Attendance[] = [];
  selectedDate: Date = new Date();
  displayedColumns = ['employee', 'employeeId', 'status', 'checkIn', 'checkOut', 'hours'];
  
  stats = {
    total: 0,
    present: 0,
    absent: 0,
    attendanceRate: 0
  };

  constructor(
    private attendanceService: AttendanceService,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    this.loadAttendance();
  }

  loadAttendance(): void {
    const dateStr = this.selectedDate.toISOString().split('T')[0];
    this.attendanceRecords = this.attendanceService.getAttendanceByDate(dateStr);
    this.stats = this.attendanceService.getDailyStats(dateStr);
  }

  getEmployee(employeeId: string) {
    return this.employeeService.getEmployeeById(employeeId);
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Present': return 'bg-green-100 text-green-800';
      case 'Absent': return 'bg-red-100 text-red-800';
      case 'Half Day': return 'bg-yellow-100 text-yellow-800';
      case 'Late': return 'bg-orange-100 text-orange-800';
      default: return '';
    }
  }
}
