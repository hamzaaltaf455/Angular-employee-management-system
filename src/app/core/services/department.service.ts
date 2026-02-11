import { Injectable } from '@angular/core';
import { Department, DepartmentStatus } from '../models';
import { LocalStorageService } from './local-storage.service';
import { EmployeeService } from './employee.service';
import { generateId } from '../utils/helpers';

const STORAGE_KEY = 'ems_departments';

@Injectable({
  providedIn: 'root'
})
export class DepartmentService {
  constructor(
    private localStorage: LocalStorageService,
    private employeeService: EmployeeService
  ) {}

  /**
   * Get all departments
   */
  getAllDepartments(): Department[] {
    return this.localStorage.getItem<Department[]>(STORAGE_KEY) || [];
  }

  /**
   * Get department by ID
   */
  getDepartmentById(id: string): Department | undefined {
    const departments = this.getAllDepartments();
    return departments.find(dept => dept.id === id);
  }

  /**
   * Create new department
   */
  createDepartment(departmentData: Omit<Department, 'id' | 'employeeCount' | 'createdAt'>): Department {
    const departments = this.getAllDepartments();
    const departmentId = generateId('DEPT', departments.length);
    
    const newDepartment: Department = {
      ...departmentData,
      id: departmentId,
      employeeCount: 0,
      createdAt: new Date().toISOString()
    };

    departments.push(newDepartment);
    this.localStorage.setItem(STORAGE_KEY, departments);
    
    return newDepartment;
  }

  /**
   * Update department
   */
  updateDepartment(id: string, departmentData: Partial<Department>): Department | null {
    const departments = this.getAllDepartments();
    const index = departments.findIndex(dept => dept.id === id);
    
    if (index !== -1) {
      departments[index] = { 
        ...departments[index], 
        ...departmentData 
      };
      this.localStorage.setItem(STORAGE_KEY, departments);
      return departments[index];
    }
    
    return null;
  }

  /**
   * Delete department
   */
  deleteDepartment(id: string): boolean {
    const departments = this.getAllDepartments();
    const filteredDepartments = departments.filter(dept => dept.id !== id);
    
    if (filteredDepartments.length < departments.length) {
      this.localStorage.setItem(STORAGE_KEY, filteredDepartments);
      return true;
    }
    
    return false;
  }

  /**
   * Update employee count for a department
   */
  updateEmployeeCount(departmentName: string): void {
    const departments = this.getAllDepartments();
    const employees = this.employeeService.getEmployeesByDepartment(departmentName);
    
    const department = departments.find(d => d.name === departmentName);
    if (department) {
      department.employeeCount = employees.length;
      this.localStorage.setItem(STORAGE_KEY, departments);
    }
  }

  /**
   * Refresh all department employee counts
   */
  refreshAllEmployeeCounts(): void {
    const departments = this.getAllDepartments();
    
    departments.forEach(dept => {
      const employees = this.employeeService.getEmployeesByDepartment(dept.name);
      dept.employeeCount = employees.length;
    });
    
    this.localStorage.setItem(STORAGE_KEY, departments);
  }
}
