import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';
import { EmployeeService } from '../../core/services/employee.service';
import { Employee } from '../../core/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <div class="max-w-4xl mx-auto space-y-6" *ngIf="employee">
      <h1 class="text-3xl font-bold text-gray-800">My Profile</h1>

      <!-- Profile Header -->
      <mat-card>
        <mat-card-content class="flex items-center gap-6">
          <img [src]="employee.avatar" [alt]="employee.firstName" class="w-32 h-32 rounded-full">
          <div class="flex-1">
            <h2 class="text-2xl font-bold">{{employee.firstName}} {{employee.lastName}}</h2>
            <p class="text-gray-600">{{employee.position}}</p>
            <p class="text-gray-600">{{employee.department}}</p>
            <p class="text-sm text-gray-500 mt-2">{{employee.employeeId}}</p>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Personal Information -->
      <mat-card>
        <mat-card-header>
          <mat-card-title>Personal Information</mat-card-title>
        </mat-card-header>
        <mat-card-content class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p class="text-sm text-gray-600">Email</p>
            <p class="font-semibold">{{employee.email}}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Phone</p>
            <p class="font-semibold">{{employee.phone}}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Gender</p>
            <p class="font-semibold">{{employee.gender}}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Date of Birth</p>
            <p class="font-semibold">{{employee.dateOfBirth}}</p>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Employment Details -->
      <mat-card>
        <mat-card-header>
          <mat-card-title>Employment Details</mat-card-title>
        </mat-card-header>
        <mat-card-content class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p class="text-sm text-gray-600">Employee ID</p>
            <p class="font-semibold">{{employee.employeeId}}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Department</p>
            <p class="font-semibold">{{employee.department}}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Position</p>
            <p class="font-semibold">{{employee.position}}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Joining Date</p>
            <p class="font-semibold">{{employee.joiningDate}}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Status</p>
            <p class="font-semibold">{{employee.status}}</p>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Address -->
      <mat-card>
        <mat-card-header>
          <mat-card-title>Address</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p class="font-semibold">{{employee.address.street}}</p>
          <p>{{employee.address.city}}, {{employee.address.state}} {{employee.address.zipCode}}</p>
          <p>{{employee.address.country}}</p>
        </mat-card-content>
      </mat-card>

      <!-- Emergency Contact -->
      <mat-card>
        <mat-card-header>
          <mat-card-title>Emergency Contact</mat-card-title>
        </mat-card-header>
        <mat-card-content class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p class="text-sm text-gray-600">Name</p>
            <p class="font-semibold">{{employee.emergencyContact.name}}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Relationship</p>
            <p class="font-semibold">{{employee.emergencyContact.relationship}}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Phone</p>
            <p class="font-semibold">{{employee.emergencyContact.phone}}</p>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  employee?: Employee;

  constructor(
    private authService: AuthService,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    const currentUser = this.authService.currentUserValue;
    if (currentUser?.employeeId) {
      this.employee = this.employeeService.getEmployeeById(currentUser.employeeId);
    }
  }
}
