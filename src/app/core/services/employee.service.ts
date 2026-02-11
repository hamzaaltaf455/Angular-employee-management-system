import { Injectable } from '@angular/core';
import { Employee, EmployeeStatus } from '../models';
import { LocalStorageService } from './local-storage.service';
import { generateId, generateAvatar } from '../utils/helpers';

const STORAGE_KEY = 'ems_employees';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  constructor(private localStorage: LocalStorageService) {}

  /**
   * Get all employees
   */
  getAllEmployees(): Employee[] {
    return this.localStorage.getItem<Employee[]>(STORAGE_KEY) || [];
  }

  /**
   * Get employee by ID
   */
  getEmployeeById(id: string): Employee | undefined {
    const employees = this.getAllEmployees();
    return employees.find(emp => emp.id === id || emp.employeeId === id);
  }

  /**
   * Create new employee
   */
  createEmployee(employeeData: Omit<Employee, 'id' | 'employeeId' | 'avatar'>): Employee {
    const employees = this.getAllEmployees();
    const employeeId = generateId('EMP', employees.length);
    
    const newEmployee: Employee = {
      ...employeeData,
      id: Date.now().toString(),
      employeeId,
      avatar: generateAvatar(`${employeeData.firstName} ${employeeData.lastName}`)
    };

    employees.push(newEmployee);
    this.localStorage.setItem(STORAGE_KEY, employees);
    
    return newEmployee;
  }

  /**
   * Update employee
   */
  updateEmployee(id: string, employeeData: Partial<Employee>): Employee | null {
    const employees = this.getAllEmployees();
    const index = employees.findIndex(emp => emp.id === id);
    
    if (index !== -1) {
      employees[index] = { 
        ...employees[index], 
        ...employeeData,
        avatar: generateAvatar(`${employeeData.firstName || employees[index].firstName} ${employeeData.lastName || employees[index].lastName}`)
      };
      this.localStorage.setItem(STORAGE_KEY, employees);
      return employees[index];
    }
    
    return null;
  }

  /**
   * Delete employee
   */
  deleteEmployee(id: string): boolean {
    const employees = this.getAllEmployees();
    const filteredEmployees = employees.filter(emp => emp.id !== id);
    
    if (filteredEmployees.length < employees.length) {
      this.localStorage.setItem(STORAGE_KEY, filteredEmployees);
      return true;
    }
    
    return false;
  }

  /**
   * Search employees
   */
  searchEmployees(query: string): Employee[] {
    const employees = this.getAllEmployees();
    const lowerQuery = query.toLowerCase();
    
    return employees.filter(emp => 
      emp.firstName.toLowerCase().includes(lowerQuery) ||
      emp.lastName.toLowerCase().includes(lowerQuery) ||
      emp.email.toLowerCase().includes(lowerQuery) ||
      emp.employeeId.toLowerCase().includes(lowerQuery) ||
      emp.position.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Filter employees by department
   */
  filterByDepartment(department: string): Employee[] {
    const employees = this.getAllEmployees();
    return employees.filter(emp => emp.department === department);
  }

  /**
   * Filter employees by status
   */
  filterByStatus(status: EmployeeStatus): Employee[] {
    const employees = this.getAllEmployees();
    return employees.filter(emp => emp.status === status);
  }

  /**
   * Get employee count by status
   */
  getCountByStatus(status: EmployeeStatus): number {
    return this.filterByStatus(status).length;
  }

  /**
   * Get employees by department
   */
  getEmployeesByDepartment(department: string): Employee[] {
    return this.filterByDepartment(department);
  }
}
