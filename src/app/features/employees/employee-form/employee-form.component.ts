import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { EmployeeService } from '../../../core/services/employee.service';
import { DepartmentService } from '../../../core/services/department.service';
import { Employee, EmployeeStatus } from '../../../core/models';
import { POSITIONS } from '../../../core/utils/constants';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSnackBarModule
  ],
  template: `
    <div class="max-w-4xl mx-auto space-y-6">
      <h1 class="text-3xl font-bold text-gray-800">{{isEditMode ? 'Edit' : 'Add'}} Employee</h1>

      <form [formGroup]="employeeForm" (ngSubmit)="onSubmit()">
        <!-- Personal Information -->
        <mat-card class="mb-6">
          <mat-card-header>
            <mat-card-title>Personal Information</mat-card-title>
          </mat-card-header>
          <mat-card-content class="pt-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <mat-form-field class="w-full" appearance="outline">
                <mat-label>First Name</mat-label>
                <input matInput formControlName="firstName" placeholder="John">
                <mat-error *ngIf="employeeForm.get('firstName')?.hasError('required')">Required</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Last Name</mat-label>
                <input matInput formControlName="lastName" placeholder="Doe">
                <mat-error *ngIf="employeeForm.get('lastName')?.hasError('required')">Required</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Email</mat-label>
                <input matInput type="email" formControlName="email" placeholder="john@example.com">
                <mat-error *ngIf="employeeForm.get('email')?.hasError('required')">Required</mat-error>
                <mat-error *ngIf="employeeForm.get('email')?.hasError('email')">Invalid email</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Phone</mat-label>
                <input matInput formControlName="phone" placeholder="+1-234-567-8900">
                <mat-error *ngIf="employeeForm.get('phone')?.hasError('required')">Required</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Gender</mat-label>
                <mat-select formControlName="gender">
                  <mat-option value="Male">Male</mat-option>
                  <mat-option value="Female">Female</mat-option>
                  <mat-option value="Other">Other</mat-option>
                </mat-select>
                <mat-error>Required</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Date of Birth</mat-label>
                <input matInput [matDatepicker]="dobPicker" formControlName="dateOfBirth">
                <mat-datepicker-toggle matSuffix [for]="dobPicker"></mat-datepicker-toggle>
                <mat-datepicker #dobPicker></mat-datepicker>
                <mat-error>Required</mat-error>
              </mat-form-field>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Employment Details -->
        <mat-card class="mb-6">
          <mat-card-header>
            <mat-card-title>Employment Details</mat-card-title>
          </mat-card-header>
          <mat-card-content class="pt-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Department</mat-label>
                <mat-select formControlName="department">
                  <mat-option *ngFor="let dept of departments" [value]="dept.name">{{dept.name}}</mat-option>
                </mat-select>
                <mat-error>Required</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Position</mat-label>
                <mat-select formControlName="position">
                  <mat-option *ngFor="let pos of positions" [value]="pos">{{pos}}</mat-option>
                </mat-select>
                <mat-error>Required</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Role</mat-label>
                <mat-select formControlName="role">
                  <mat-option value="Junior">Junior</mat-option>
                  <mat-option value="Mid-Level">Mid-Level</mat-option>
                  <mat-option value="Senior">Senior</mat-option>
                </mat-select>
                <mat-error>Required</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Joining Date</mat-label>
                <input matInput [matDatepicker]="joinPicker" formControlName="joiningDate">
                <mat-datepicker-toggle matSuffix [for]="joinPicker"></mat-datepicker-toggle>
                <mat-datepicker #joinPicker></mat-datepicker>
                <mat-error>Required</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Salary</mat-label>
                <input matInput type="number" formControlName="salary" placeholder="50000">
                <mat-error *ngIf="employeeForm.get('salary')?.hasError('required')">Required</mat-error>
                <mat-error *ngIf="employeeForm.get('salary')?.hasError('min')">Must be positive</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Status</mat-label>
                <mat-select formControlName="status">
                  <mat-option value="Active">Active</mat-option>
                  <mat-option value="Inactive">Inactive</mat-option>
                  <mat-option value="On Leave">On Leave</mat-option>
                </mat-select>
                <mat-error>Required</mat-error>
              </mat-form-field>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Address Information -->
        <mat-card class="mb-6" formGroupName="address">
          <mat-card-header>
            <mat-card-title>Address Information</mat-card-title>
          </mat-card-header>
          <mat-card-content class="pt-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <mat-form-field class="w-full md:col-span-2" appearance="outline">
                <mat-label>Street</mat-label>
                <input matInput formControlName="street" placeholder="123 Main St">
                <mat-error>Required</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>City</mat-label>
                <input matInput formControlName="city" placeholder="New York">
                <mat-error>Required</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>State</mat-label>
                <input matInput formControlName="state" placeholder="NY">
                <mat-error>Required</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Zip Code</mat-label>
                <input matInput formControlName="zipCode" placeholder="10001">
                <mat-error>Required</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Country</mat-label>
                <input matInput formControlName="country" placeholder="USA">
                <mat-error>Required</mat-error>
              </mat-form-field>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Emergency Contact -->
        <mat-card class="mb-6" formGroupName="emergencyContact">
          <mat-card-header>
            <mat-card-title>Emergency Contact</mat-card-title>
          </mat-card-header>
          <mat-card-content class="pt-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Name</mat-label>
                <input matInput formControlName="name" placeholder="Jane Doe">
                <mat-error>Required</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Relationship</mat-label>
                <input matInput formControlName="relationship" placeholder="Spouse">
                <mat-error>Required</mat-error>
              </mat-form-field>

              <mat-form-field class="w-full" appearance="outline">
                <mat-label>Phone</mat-label>
                <input matInput formControlName="phone" placeholder="+1-234-567-8900">
                <mat-error>Required</mat-error>
              </mat-form-field>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Actions -->
        <div class="flex gap-4 justify-end">
          <button mat-button type="button" (click)="cancel()">Cancel</button>
          <button mat-raised-button color="primary" type="submit" [disabled]="employeeForm.invalid">
            {{isEditMode ? 'Update' : 'Create'}} Employee
          </button>
        </div>
      </form>
    </div>
  `,
  styles: []
})
export class EmployeeFormComponent implements OnInit {
  employeeForm: FormGroup;
  isEditMode = false;
  employeeId?: string;
  departments: any[] = [];
  positions = POSITIONS;

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private departmentService: DepartmentService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {
    this.employeeForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      gender: ['', Validators.required],
      dateOfBirth: ['', Validators.required],
      department: ['', Validators.required],
      position: ['', Validators.required],
      role: ['', Validators.required],
      joiningDate: ['', Validators.required],
      salary: ['', [Validators.required, Validators.min(0)]],
      status: ['Active', Validators.required],
      address: this.fb.group({
        street: ['', Validators.required],
        city: ['', Validators.required],
        state: ['', Validators.required],
        zipCode: ['', Validators.required],
        country: ['USA', Validators.required]
      }),
      emergencyContact: this.fb.group({
        name: ['', Validators.required],
        relationship: ['', Validators.required],
        phone: ['', Validators.required]
      })
    });
  }

  ngOnInit(): void {
    this.departments = this.departmentService.getAllDepartments();
    
    this.employeeId = this.route.snapshot.paramMap.get('id') || undefined;
    if (this.employeeId) {
      this.isEditMode = true;
      this.loadEmployee();
    }
  }

  loadEmployee(): void {
    if (this.employeeId) {
      const employee = this.employeeService.getEmployeeById(this.employeeId);
      if (employee) {
        this.employeeForm.patchValue({
          ...employee,
          dateOfBirth: new Date(employee.dateOfBirth),
          joiningDate: new Date(employee.joiningDate)
        });
      }
    }
  }

  onSubmit(): void {
    if (this.employeeForm.valid) {
      const formValue = this.employeeForm.value;
      const employeeData = {
        ...formValue,
        dateOfBirth: formValue.dateOfBirth.toISOString().split('T')[0],
        joiningDate: formValue.joiningDate.toISOString().split('T')[0]
      };

      if (this.isEditMode && this.employeeId) {
        this.employeeService.updateEmployee(this.employeeId, employeeData);
        this.snackBar.open('Employee updated successfully', 'Close', { duration: 3000 });
      } else {
        this.employeeService.createEmployee(employeeData);
        this.snackBar.open('Employee created successfully', 'Close', { duration: 3000 });
      }

      this.router.navigate(['/employees']);
    }
  }

  cancel(): void {
    this.router.navigate(['/employees']);
  }
}
