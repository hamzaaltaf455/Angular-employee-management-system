export enum DepartmentStatus {
  ACTIVE = 'Active',
  INACTIVE = 'Inactive'
}

export interface Department {
  id: string;
  name: string;
  description: string;
  headOfDepartment: string;
  employeeCount: number;
  createdAt: string;
  status: DepartmentStatus;
}
