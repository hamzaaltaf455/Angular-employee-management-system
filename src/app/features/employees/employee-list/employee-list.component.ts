import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EmployeeService } from '../../../core/services/employee.service';
import { DepartmentService } from '../../../core/services/department.service';
import { Employee, EmployeeStatus } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h1 class="text-3xl font-bold text-gray-800">Employees</h1>
        <button mat-raised-button color="primary" routerLink="/employees/add" *ngIf="canManageEmployees">
          <mat-icon>add</mat-icon>
          Add Employee
        </button>
      </div>

      <!-- Filters -->
      <div class="bg-white p-4 rounded-lg shadow">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <mat-form-field class="w-full" appearance="outline">
            <mat-label>Search</mat-label>
            <input matInput [(ngModel)]="searchQuery" (ngModelChange)="applyFilters()" placeholder="Name, Email, ID...">
            <mat-icon matPrefix>search</mat-icon>
          </mat-form-field>

          <mat-form-field class="w-full" appearance="outline">
            <mat-label>Department</mat-label>
            <mat-select [(ngModel)]="filterDepartment" (ngModelChange)="applyFilters()">
              <mat-option value="">All Departments</mat-option>
              <mat-option *ngFor="let dept of departments" [value]="dept.name">{{dept.name}}</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field class="w-full" appearance="outline">
            <mat-label>Status</mat-label>
            <mat-select [(ngModel)]="filterStatus" (ngModelChange)="applyFilters()">
              <mat-option value="">All Status</mat-option>
              <mat-option value="Active">Active</mat-option>
              <mat-option value="Inactive">Inactive</mat-option>
              <mat-option value="On Leave">On Leave</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field class="w-full" appearance="outline">
            <mat-label>Sort By</mat-label>
            <mat-select [(ngModel)]="sortBy" (ngModelChange)="applyFilters()">
              <mat-option value="firstName">First Name</mat-option>
              <mat-option value="lastName">Last Name</mat-option>
              <mat-option value="joiningDate">Joining Date</mat-option>
              <mat-option value="salary">Salary</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </div>

      <!-- Table -->
      <div class="bg-white rounded-lg shadow overflow-hidden">
        <table mat-table [dataSource]="paginatedEmployees" class="w-full">
          <!-- Avatar Column -->
          <ng-container matColumnDef="avatar">
            <th mat-header-cell *matHeaderCellDef> Avatar </th>
            <td mat-cell *matCellDef="let employee">
              <img [src]="employee.avatar" [alt]="employee.firstName" class="w-10 h-10 rounded-full">
            </td>
          </ng-container>

          <!-- ID Column -->
          <ng-container matColumnDef="employeeId">
            <th mat-header-cell *matHeaderCellDef> ID </th>
            <td mat-cell *matCellDef="let employee"> {{employee.employeeId}} </td>
          </ng-container>

          <!-- Name Column -->
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef> Name </th>
            <td mat-cell *matCellDef="let employee"> {{employee.firstName}} {{employee.lastName}} </td>
          </ng-container>

          <!-- Email Column -->
          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef> Email </th>
            <td mat-cell *matCellDef="let employee"> {{employee.email}} </td>
          </ng-container>

          <!-- Department Column -->
          <ng-container matColumnDef="department">
            <th mat-header-cell *matHeaderCellDef> Department </th>
            <td mat-cell *matCellDef="let employee"> {{employee.department}} </td>
          </ng-container>

          <!-- Position Column -->
          <ng-container matColumnDef="position">
            <th mat-header-cell *matHeaderCellDef> Position </th>
            <td mat-cell *matCellDef="let employee"> {{employee.position}} </td>
          </ng-container>

          <!-- Status Column -->
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef> Status </th>
            <td mat-cell *matCellDef="let employee">
              <mat-chip [class]="getStatusClass(employee.status)">{{employee.status}}</mat-chip>
            </td>
          </ng-container>

          <!-- Actions Column -->
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef> Actions </th>
            <td mat-cell *matCellDef="let employee">
              <button mat-icon-button [routerLink]="['/employees', employee.id]" matTooltip="View Details">
                <mat-icon>visibility</mat-icon>
              </button>
              <button mat-icon-button [routerLink]="['/employees/edit', employee.id]" *ngIf="canManageEmployees" matTooltip="Edit">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="deleteEmployee(employee)" *ngIf="canManageEmployees" matTooltip="Delete">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="hover:bg-gray-50"></tr>
        </table>

        <mat-paginator 
          [length]="filteredEmployees.length"
          [pageSize]="pageSize"
          [pageSizeOptions]="[5, 10, 25, 50]"
          (page)="onPageChange($event)"
        ></mat-paginator>
      </div>
    </div>
  `,
  styles: [`
    table {
      width: 100%;
    }
  `]
})
export class EmployeeListComponent implements OnInit {
  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  paginatedEmployees: Employee[] = [];
  departments: any[] = [];
  
  displayedColumns = ['avatar', 'employeeId', 'name', 'email', 'department', 'position', 'status', 'actions'];
  
  searchQuery = '';
  filterDepartment = '';
  filterStatus = '';
  sortBy = 'firstName';
  
  pageSize = 10;
  pageIndex = 0;

  get canManageEmployees(): boolean {
    return this.authService.hasRole([UserRole.ADMIN, UserRole.MANAGER]);
  }

  constructor(
    private employeeService: EmployeeService,
    private departmentService: DepartmentService,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.employees = this.employeeService.getAllEmployees();
    this.departments = this.departmentService.getAllDepartments();
    this.applyFilters();
  }

  applyFilters(): void {
    let result = [...this.employees];

    // Search filter
    if (this.searchQuery) {
      result = this.employeeService.searchEmployees(this.searchQuery);
    }

    // Department filter
    if (this.filterDepartment) {
      result = result.filter(emp => emp.department === this.filterDepartment);
    }

    // Status filter
    if (this.filterStatus) {
      result = result.filter(emp => emp.status === this.filterStatus);
    }

    // Sort
    result.sort((a, b) => {
      const aVal = a[this.sortBy as keyof Employee];
      const bVal = b[this.sortBy as keyof Employee];
      if (aVal && bVal && aVal < bVal) return -1;
      if (aVal && bVal && aVal > bVal) return 1;
      return 0;
    });

    this.filteredEmployees = result;
    this.pageIndex = 0;
    this.updatePagination();
  }

  onPageChange(event: PageEvent): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
    this.updatePagination();
  }

  updatePagination(): void {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedEmployees = this.filteredEmployees.slice(startIndex, endIndex);
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Inactive': return 'bg-red-100 text-red-800';
      case 'On Leave': return 'bg-yellow-100 text-yellow-800';
      default: return '';
    }
  }

  deleteEmployee(employee: Employee): void {
    if (confirm(`Are you sure you want to delete ${employee.firstName} ${employee.lastName}?`)) {
      if (this.employeeService.deleteEmployee(employee.id)) {
        this.snackBar.open('Employee deleted successfully', 'Close', { duration: 3000 });
        this.loadData();
      }
    }
  }
}
