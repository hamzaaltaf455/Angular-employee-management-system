import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { User, UserRole } from '../models';
import { LocalStorageService } from './local-storage.service';

const STORAGE_KEY = 'ems_auth_user';

/**
 * Demo users for authentication
 */
const DEMO_USERS: User[] = [
  {
    id: '1',
    email: 'admin@ems.com',
    password: 'admin123',
    role: UserRole.ADMIN,
    employeeId: 'EMP001'
  },
  {
    id: '2',
    email: 'manager@ems.com',
    password: 'manager123',
    role: UserRole.MANAGER,
    employeeId: 'EMP002'
  },
  {
    id: '3',
    email: 'employee@ems.com',
    password: 'employee123',
    role: UserRole.EMPLOYEE,
    employeeId: 'EMP003'
  }
];

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser$: Observable<User | null>;

  constructor(
    private localStorage: LocalStorageService,
    private router: Router
  ) {
    const user = this.localStorage.getItem<User>(STORAGE_KEY);
    this.currentUserSubject = new BehaviorSubject<User | null>(user);
    this.currentUser$ = this.currentUserSubject.asObservable();
  }

  /**
   * Get current user value
   */
  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Check if user is authenticated
   */
  public get isAuthenticated(): boolean {
    return !!this.currentUserValue;
  }

  /**
   * Get current user role
   */
  public get userRole(): UserRole | null {
    return this.currentUserValue?.role || null;
  }

  /**
   * Login user
   */
  login(email: string, password: string): boolean {
    const user = DEMO_USERS.find(u => u.email === email && u.password === password);
    
    if (user) {
      const userWithoutPassword = { ...user };
      delete (userWithoutPassword as any).password;
      
      this.localStorage.setItem(STORAGE_KEY, userWithoutPassword);
      this.currentUserSubject.next(userWithoutPassword);
      return true;
    }
    
    return false;
  }

  /**
   * Logout user
   */
  logout(): void {
    this.localStorage.removeItem(STORAGE_KEY);
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  /**
   * Check if user has specific role
   */
  hasRole(roles: UserRole[]): boolean {
    const currentRole = this.userRole;
    return currentRole ? roles.includes(currentRole) : false;
  }

  /**
   * Get demo credentials (for display purposes)
   */
  getDemoCredentials(): Array<{email: string, password: string, role: string}> {
    return DEMO_USERS.map(u => ({
      email: u.email,
      password: u.password,
      role: u.role
    }));
  }
}
