import { UserRole } from '../models';

export const ROLES = {
  ADMIN: UserRole.ADMIN,
  MANAGER: UserRole.MANAGER,
  EMPLOYEE: UserRole.EMPLOYEE
};

export const EMPLOYEE_STATUS = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  ON_LEAVE: 'On Leave'
};

export const ATTENDANCE_STATUS = {
  PRESENT: 'Present',
  ABSENT: 'Absent',
  HALF_DAY: 'Half Day',
  LATE: 'Late'
};

export const LEAVE_STATUS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected'
};

export const LEAVE_TYPES = [
  'Sick Leave',
  'Casual Leave',
  'Annual Leave',
  'Maternity Leave',
  'Paternity Leave',
  'Unpaid Leave'
];

export const POSITIONS = [
  'Software Engineer',
  'Senior Software Engineer',
  'Team Lead',
  'Project Manager',
  'HR Manager',
  'HR Executive',
  'Marketing Manager',
  'Marketing Executive',
  'Sales Manager',
  'Sales Executive',
  'Finance Manager',
  'Accountant',
  'Business Analyst',
  'DevOps Engineer',
  'QA Engineer',
  'UI/UX Designer',
  'Product Manager',
  'Data Analyst',
  'System Administrator',
  'Customer Support'
];

export const CHART_COLORS = [
  '#0ea5e9',
  '#8b5cf6',
  '#ec4899',
  '#f59e0b',
  '#10b981',
  '#ef4444',
  '#3b82f6',
  '#14b8a6',
  '#f97316',
  '#6366f1'
];

export interface MenuItem {
  label: string;
  icon: string;
  route: string;
  roles: UserRole[];
}

export const MENU_ITEMS: MenuItem[] = [
  {
    label: 'Dashboard',
    icon: 'dashboard',
    route: '/dashboard',
    roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE]
  },
  {
    label: 'Employees',
    icon: 'people',
    route: '/employees',
    roles: [UserRole.ADMIN, UserRole.MANAGER]
  },
  {
    label: 'Departments',
    icon: 'business',
    route: '/departments',
    roles: [UserRole.ADMIN, UserRole.MANAGER]
  },
  {
    label: 'Attendance',
    icon: 'event_available',
    route: '/attendance',
    roles: [UserRole.ADMIN, UserRole.MANAGER]
  },
  {
    label: 'Leave Management',
    icon: 'event_busy',
    route: '/leave',
    roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE]
  },
  {
    label: 'Profile',
    icon: 'person',
    route: '/profile',
    roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE]
  }
];
