import { Injectable } from '@angular/core';
import { LocalStorageService } from '../services/local-storage.service';
import { Employee, EmployeeStatus, Department, DepartmentStatus, Attendance, AttendanceStatus, Leave, LeaveStatus, LeaveType } from '../models';
import { generateAvatar, randomDate, randomNumber, randomItem } from '../utils/helpers';
import { POSITIONS } from '../utils/constants';

@Injectable({
  providedIn: 'root'
})
export class MockDataService {
  constructor(private localStorage: LocalStorageService) {}

  /**
   * Initialize all mock data
   */
  initializeMockData(): void {
    // Only initialize if data doesn't exist
    if (!this.localStorage.hasItem('ems_employees')) {
      this.initializeDepartments();
      this.initializeEmployees();
      this.initializeAttendance();
      this.initializeLeaves();
    }
  }

  /**
   * Initialize departments
   */
  private initializeDepartments(): void {
    const departments: Department[] = [
      {
        id: 'DEPT001',
        name: 'Engineering',
        description: 'Software development and technical operations',
        headOfDepartment: 'EMP001',
        employeeCount: 0,
        createdAt: '2024-01-01',
        status: DepartmentStatus.ACTIVE
      },
      {
        id: 'DEPT002',
        name: 'Human Resources',
        description: 'Employee relations and recruitment',
        headOfDepartment: 'EMP002',
        employeeCount: 0,
        createdAt: '2024-01-01',
        status: DepartmentStatus.ACTIVE
      },
      {
        id: 'DEPT003',
        name: 'Marketing',
        description: 'Brand management and digital marketing',
        headOfDepartment: 'EMP006',
        employeeCount: 0,
        createdAt: '2024-01-01',
        status: DepartmentStatus.ACTIVE
      },
      {
        id: 'DEPT004',
        name: 'Sales',
        description: 'Business development and customer relations',
        headOfDepartment: 'EMP011',
        employeeCount: 0,
        createdAt: '2024-01-01',
        status: DepartmentStatus.ACTIVE
      },
      {
        id: 'DEPT005',
        name: 'Finance',
        description: 'Financial planning and accounting',
        headOfDepartment: 'EMP016',
        employeeCount: 0,
        createdAt: '2024-01-01',
        status: DepartmentStatus.ACTIVE
      }
    ];

    this.localStorage.setItem('ems_departments', departments);
  }

  /**
   * Initialize employees
   */
  private initializeEmployees(): void {
    const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa', 'William', 'Emma', 'James', 'Olivia', 'Daniel', 'Sophia', 'Thomas', 'Isabella', 'Christopher', 'Mia', 'Matthew', 'Charlotte'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];
    const departments = ['Engineering', 'Human Resources', 'Marketing', 'Sales', 'Finance'];
    const genders: ('Male' | 'Female')[] = ['Male', 'Female'];
    const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose'];
    const states = ['NY', 'CA', 'IL', 'TX', 'AZ', 'PA', 'TX', 'CA', 'TX', 'CA'];

    const employees: Employee[] = [];

    for (let i = 0; i < 20; i++) {
      const firstName = firstNames[i % firstNames.length];
      const lastName = lastNames[i % lastNames.length];
      const department = departments[i % departments.length];
      const cityIndex = i % cities.length;
      
      const employee: Employee = {
        id: `${Date.now()}-${i}`,
        employeeId: `EMP${String(i + 1).padStart(3, '0')}`,
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@ems.com`,
        phone: `+1-${randomNumber(200, 999)}-${randomNumber(100, 999)}-${randomNumber(1000, 9999)}`,
        gender: genders[i % 2],
        dateOfBirth: randomDate(new Date('1980-01-01'), new Date('2000-12-31')),
        department,
        position: POSITIONS[i % POSITIONS.length],
        role: i < 5 ? 'Senior' : i < 10 ? 'Mid-Level' : 'Junior',
        joiningDate: randomDate(new Date('2020-01-01'), new Date('2025-01-01')),
        salary: randomNumber(40000, 150000),
        status: i < 18 ? EmployeeStatus.ACTIVE : i === 18 ? EmployeeStatus.ON_LEAVE : EmployeeStatus.INACTIVE,
        address: {
          street: `${randomNumber(100, 9999)} Main Street`,
          city: cities[cityIndex],
          state: states[cityIndex],
          zipCode: String(randomNumber(10000, 99999)),
          country: 'USA'
        },
        emergencyContact: {
          name: `Emergency Contact ${i + 1}`,
          relationship: i % 2 === 0 ? 'Spouse' : 'Parent',
          phone: `+1-${randomNumber(200, 999)}-${randomNumber(100, 999)}-${randomNumber(1000, 9999)}`
        },
        avatar: generateAvatar(`${firstName} ${lastName}`)
      };

      employees.push(employee);
    }

    this.localStorage.setItem('ems_employees', employees);

    // Update department employee counts
    const departments_data = this.localStorage.getItem<Department[]>('ems_departments') || [];
    departments_data.forEach(dept => {
      dept.employeeCount = employees.filter(emp => emp.department === dept.name).length;
    });
    this.localStorage.setItem('ems_departments', departments_data);
  }

  /**
   * Initialize attendance records
   */
  private initializeAttendance(): void {
    const employees = this.localStorage.getItem<Employee[]>('ems_employees') || [];
    const attendance: Attendance[] = [];
    const statuses = [AttendanceStatus.PRESENT, AttendanceStatus.PRESENT, AttendanceStatus.PRESENT, AttendanceStatus.LATE, AttendanceStatus.ABSENT, AttendanceStatus.HALF_DAY];

    // Generate attendance for last 30 days
    for (let day = 0; day < 30; day++) {
      const date = new Date();
      date.setDate(date.getDate() - day);
      const dateStr = date.toISOString().split('T')[0];

      employees.forEach(emp => {
        const status = randomItem(statuses);
        
        const record: Attendance = {
          id: `ATT-${emp.employeeId}-${dateStr}`,
          employeeId: emp.employeeId,
          date: dateStr,
          status,
          checkInTime: status !== AttendanceStatus.ABSENT ? `${randomNumber(8, 10)}:${randomNumber(0, 59).toString().padStart(2, '0')}` : undefined,
          checkOutTime: status !== AttendanceStatus.ABSENT ? `${randomNumber(17, 19)}:${randomNumber(0, 59).toString().padStart(2, '0')}` : undefined,
          workingHours: status === AttendanceStatus.ABSENT ? 0 : status === AttendanceStatus.HALF_DAY ? 4 : randomNumber(7, 9),
          notes: status === AttendanceStatus.LATE ? 'Traffic delay' : undefined
        };

        attendance.push(record);
      });
    }

    this.localStorage.setItem('ems_attendance', attendance);
  }

  /**
   * Initialize leave applications
   */
  private initializeLeaves(): void {
    const employees = this.localStorage.getItem<Employee[]>('ems_employees') || [];
    const leaves: Leave[] = [];
    const leaveTypes = Object.values(LeaveType);
    const statuses = [LeaveStatus.PENDING, LeaveStatus.APPROVED, LeaveStatus.APPROVED, LeaveStatus.REJECTED];

    // Create 15 leave applications
    for (let i = 0; i < 15; i++) {
      const employee = employees[i % employees.length];
      const status = randomItem(statuses);
      const leaveType = randomItem(leaveTypes);
      const startDate = randomDate(new Date('2025-12-01'), new Date('2026-03-01'));
      const endDateObj = new Date(startDate);
      endDateObj.setDate(endDateObj.getDate() + randomNumber(1, 5));
      const endDate = endDateObj.toISOString().split('T')[0];
      
      const leave: Leave = {
        id: `LEAVE${String(i + 1).padStart(3, '0')}`,
        employeeId: employee.employeeId,
        leaveType,
        startDate,
        endDate,
        days: Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1,
        reason: `${leaveType} - Personal reasons`,
        status,
        appliedOn: randomDate(new Date('2025-11-01'), new Date('2026-01-15')),
        approvedBy: status !== LeaveStatus.PENDING ? 'EMP001' : undefined,
        approvedOn: status !== LeaveStatus.PENDING ? new Date().toISOString().split('T')[0] : undefined
      };

      leaves.push(leave);
    }

    this.localStorage.setItem('ems_leaves', leaves);
  }

  /**
   * Clear all data
   */
  clearAllData(): void {
    this.localStorage.removeItem('ems_employees');
    this.localStorage.removeItem('ems_departments');
    this.localStorage.removeItem('ems_attendance');
    this.localStorage.removeItem('ems_leaves');
  }

  /**
   * Reset all data
   */
  resetData(): void {
    this.clearAllData();
    this.initializeMockData();
  }
}
