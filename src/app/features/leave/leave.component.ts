import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { LeaveService } from '../../core/services/leave.service';
import { EmployeeService } from '../../core/services/employee.service';
import { AuthService } from '../../core/services/auth.service';
import { Leave, LeaveType, LeaveStatus, UserRole } from '../../core/models';

@Component({
  selector: 'app-leave',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatChipsModule,
    MatSnackBarModule
  ],
  template: `
    <div class="space-y-6">
      <h1 class="text-3xl font-bold text-gray-800">Leave Management</h1>

      <!-- Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <mat-card>
          <mat-card-content class="text-center">
            <p class="text-gray-600">Total Leaves</p>
            <h3 class="text-3xl font-bold text-blue-600">{{stats.total}}</h3>
          </mat-card-content>
        </mat-card>
        <mat-card>
          <mat-card-content class="text-center">
            <p class="text-gray-600">Pending</p>
            <h3 class="text-3xl font-bold text-yellow-600">{{stats.pending}}</h3>
          </mat-card-content>
        </mat-card>
        <mat-card>
          <mat-card-content class="text-center">
            <p class="text-gray-600">Approved</p>
            <h3 class="text-3xl font-bold text-green-600">{{stats.approved}}</h3>
          </mat-card-content>
        </mat-card>
        <mat-card>
          <mat-card-content class="text-center">
            <p class="text-gray-600">Rejected</p>
            <h3 class="text-3xl font-bold text-red-600">{{stats.rejected}}</h3>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Apply Leave Form -->
      <mat-card>
        <mat-card-header>
          <mat-card-title>Apply for Leave</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="leaveForm" (ngSubmit)="applyLeave()" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <mat-form-field class="w-full" appearance="outline">
              <mat-label>Leave Type</mat-label>
              <mat-select formControlName="leaveType">
                <mat-option value="Sick Leave">Sick Leave</mat-option>
                <mat-option value="Casual Leave">Casual Leave</mat-option>
                <mat-option value="Annual Leave">Annual Leave</mat-option>
                <mat-option value="Maternity Leave">Maternity Leave</mat-option>
                <mat-option value="Paternity Leave">Paternity Leave</mat-option>
                <mat-option value="Unpaid Leave">Unpaid Leave</mat-option>
              </mat-select>
              <mat-error>Required</mat-error>
            </mat-form-field>

            <mat-form-field class="w-full" appearance="outline">
              <mat-label>Start Date</mat-label>
              <input matInput [matDatepicker]="startPicker" formControlName="startDate">
              <mat-datepicker-toggle matSuffix [for]="startPicker"></mat-datepicker-toggle>
              <mat-datepicker #startPicker></mat-datepicker>
              <mat-error>Required</mat-error>
            </mat-form-field>

            <mat-form-field class="w-full" appearance="outline">
              <mat-label>End Date</mat-label>
              <input matInput [matDatepicker]="endPicker" formControlName="endDate">
              <mat-datepicker-toggle matSuffix [for]="endPicker"></mat-datepicker-toggle>
              <mat-datepicker #endPicker></mat-datepicker>
              <mat-error>Required</mat-error>
            </mat-form-field>

            <mat-form-field class="w-full md:col-span-2" appearance="outline">
              <mat-label>Reason</mat-label>
              <textarea matInput rows="3" formControlName="reason" placeholder="Enter reason for leave"></textarea>
              <mat-error>Required</mat-error>
            </mat-form-field>

            <div class="md:col-span-2">
              <button mat-raised-button color="primary" type="submit" [disabled]="leaveForm.invalid">
                <mat-icon>send</mat-icon>
                Submit Leave Application
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- Leave List -->
      <mat-card>
        <mat-card-header>
          <mat-card-title>Leave Applications</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <table mat-table [dataSource]="leaves" class="w-full">
            <ng-container matColumnDef="employee">
              <th mat-header-cell *matHeaderCellDef> Employee </th>
              <td mat-cell *matCellDef="let leave">
                {{getEmployee(leave.employeeId)?.firstName}} {{getEmployee(leave.employeeId)?.lastName}}
              </td>
            </ng-container>

            <ng-container matColumnDef="leaveType">
              <th mat-header-cell *matHeaderCellDef> Type </th>
              <td mat-cell *matCellDef="let leave"> {{leave.leaveType}} </td>
            </ng-container>

            <ng-container matColumnDef="dates">
              <th mat-header-cell *matHeaderCellDef> Dates </th>
              <td mat-cell *matCellDef="let leave"> {{leave.startDate}} to {{leave.endDate}} ({{leave.days}} days) </td>
            </ng-container>

            <ng-container matColumnDef="reason">
              <th mat-header-cell *matHeaderCellDef> Reason </th>
              <td mat-cell *matCellDef="let leave"> {{leave.reason}} </td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef> Status </th>
              <td mat-cell *matCellDef="let leave">
                <mat-chip [class]="getStatusClass(leave.status)">{{leave.status}}</mat-chip>
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef> Actions </th>
              <td mat-cell *matCellDef="let leave">
                <button mat-icon-button color="primary" *ngIf="canApprove && leave.status === 'Pending'" 
                  (click)="approveLeave(leave.id)" matTooltip="Approve">
                  <mat-icon>check_circle</mat-icon>
                </button>
                <button mat-icon-button color="warn" *ngIf="canApprove && leave.status === 'Pending'" 
                  (click)="rejectLeave(leave.id)" matTooltip="Reject">
                  <mat-icon>cancel</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class LeaveComponent implements OnInit {
  leaveForm: FormGroup;
  leaves: Leave[] = [];
  displayedColumns = ['employee', 'leaveType', 'dates', 'reason', 'status', 'actions'];
  
  stats = {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  };

  get canApprove(): boolean {
    return this.authService.hasRole([UserRole.ADMIN, UserRole.MANAGER]);
  }

  constructor(
    private fb: FormBuilder,
    private leaveService: LeaveService,
    private employeeService: EmployeeService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {
    this.leaveForm = this.fb.group({
      leaveType: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      reason: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadLeaves();
  }

  loadLeaves(): void {
    const currentUser = this.authService.currentUserValue;
    if (!currentUser) return;

    if (this.canApprove) {
      this.leaves = this.leaveService.getAllLeaves();
      this.stats = this.leaveService.getLeaveStats();
    } else {
      this.leaves = this.leaveService.getLeavesByEmployee(currentUser.employeeId!);
      this.stats = this.leaveService.getLeaveStats(currentUser.employeeId);
    }
  }

  applyLeave(): void {
    if (this.leaveForm.valid) {
      const currentUser = this.authService.currentUserValue;
      if (!currentUser?.employeeId) return;

      const formValue = this.leaveForm.value;
      this.leaveService.applyLeave({
        employeeId: currentUser.employeeId,
        leaveType: formValue.leaveType,
        startDate: formValue.startDate.toISOString().split('T')[0],
        endDate: formValue.endDate.toISOString().split('T')[0],
        reason: formValue.reason
      });

      this.snackBar.open('Leave applied successfully', 'Close', { duration: 3000 });
      this.leaveForm.reset();
      this.loadLeaves();
    }
  }

  approveLeave(id: string): void {
    this.leaveService.approveLeave(id);
    this.snackBar.open('Leave approved', 'Close', { duration: 3000 });
    this.loadLeaves();
  }

  rejectLeave(id: string): void {
    this.leaveService.rejectLeave(id);
    this.snackBar.open('Leave rejected', 'Close', { duration: 3000 });
    this.loadLeaves();
  }

  getEmployee(employeeId: string) {
    return this.employeeService.getEmployeeById(employeeId);
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Rejected': return 'bg-red-100 text-red-800';
      default: return '';
    }
  }
}
