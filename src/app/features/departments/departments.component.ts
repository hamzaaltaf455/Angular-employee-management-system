import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { DepartmentService } from '../../core/services/department.service';
import { Department } from '../../core/models';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule],
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h1 class="text-3xl font-bold text-gray-800">Departments</h1>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <mat-card *ngFor="let dept of departments" class="hover:shadow-xl transition-shadow">
          <mat-card-header>
            <mat-card-title>{{dept.name}}</mat-card-title>
            <mat-card-subtitle>{{dept.id}}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p class="text-gray-600 mb-4">{{dept.description}}</p>
            <div class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Employees:</span>
                <span class="font-semibold">{{dept.employeeCount}}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Status:</span>
                <mat-chip [class]="dept.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'">
                  {{dept.status}}
                </mat-chip>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `
})
export class DepartmentsComponent implements OnInit {
  departments: Department[] = [];

  constructor(private departmentService: DepartmentService) {}

  ngOnInit(): void {
    this.departments = this.departmentService.getAllDepartments();
  }
}
