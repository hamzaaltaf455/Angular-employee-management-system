import { Injectable } from '@angular/core';
import { Leave, LeaveStatus, LeaveType } from '../models';
import { LocalStorageService } from './local-storage.service';
import { generateId, calculateDaysBetween } from '../utils/helpers';
import { AuthService } from './auth.service';

const STORAGE_KEY = 'ems_leaves';

@Injectable({
  providedIn: 'root'
})
export class LeaveService {
  constructor(
    private localStorage: LocalStorageService,
    private authService: AuthService
  ) {}

  /**
   * Get all leave records
   */
  getAllLeaves(): Leave[] {
    return this.localStorage.getItem<Leave[]>(STORAGE_KEY) || [];
  }

  /**
   * Get leave by ID
   */
  getLeaveById(id: string): Leave | undefined {
    const leaves = this.getAllLeaves();
    return leaves.find(leave => leave.id === id);
  }

  /**
   * Get leaves by employee ID
   */
  getLeavesByEmployee(employeeId: string): Leave[] {
    const leaves = this.getAllLeaves();
    return leaves.filter(leave => leave.employeeId === employeeId);
  }

  /**
   * Get leaves by status
   */
  getLeavesByStatus(status: LeaveStatus): Leave[] {
    const leaves = this.getAllLeaves();
    return leaves.filter(leave => leave.status === status);
  }

  /**
   * Apply for leave
   */
  applyLeave(leaveData: Omit<Leave, 'id' | 'days' | 'appliedOn' | 'status'>): Leave {
    const leaves = this.getAllLeaves();
    const leaveId = generateId('LEAVE', leaves.length);
    const days = calculateDaysBetween(leaveData.startDate, leaveData.endDate);
    
    const newLeave: Leave = {
      ...leaveData,
      id: leaveId,
      days,
      status: LeaveStatus.PENDING,
      appliedOn: new Date().toISOString().split('T')[0]
    };

    leaves.push(newLeave);
    this.localStorage.setItem(STORAGE_KEY, leaves);
    
    return newLeave;
  }

  /**
   * Update leave
   */
  updateLeave(id: string, leaveData: Partial<Leave>): Leave | null {
    const leaves = this.getAllLeaves();
    const index = leaves.findIndex(leave => leave.id === id);
    
    if (index !== -1) {
      if (leaveData.startDate || leaveData.endDate) {
        const startDate = leaveData.startDate || leaves[index].startDate;
        const endDate = leaveData.endDate || leaves[index].endDate;
        leaveData.days = calculateDaysBetween(startDate, endDate);
      }
      
      leaves[index] = { 
        ...leaves[index], 
        ...leaveData 
      };
      this.localStorage.setItem(STORAGE_KEY, leaves);
      return leaves[index];
    }
    
    return null;
  }

  /**
   * Approve leave
   */
  approveLeave(id: string): Leave | null {
    const currentUser = this.authService.currentUserValue;
    if (!currentUser) return null;

    return this.updateLeave(id, {
      status: LeaveStatus.APPROVED,
      approvedBy: currentUser.employeeId,
      approvedOn: new Date().toISOString().split('T')[0]
    });
  }

  /**
   * Reject leave
   */
  rejectLeave(id: string): Leave | null {
    const currentUser = this.authService.currentUserValue;
    if (!currentUser) return null;

    return this.updateLeave(id, {
      status: LeaveStatus.REJECTED,
      approvedBy: currentUser.employeeId,
      approvedOn: new Date().toISOString().split('T')[0]
    });
  }

  /**
   * Delete leave
   */
  deleteLeave(id: string): boolean {
    const leaves = this.getAllLeaves();
    const filteredLeaves = leaves.filter(leave => leave.id !== id);
    
    if (filteredLeaves.length < leaves.length) {
      this.localStorage.setItem(STORAGE_KEY, filteredLeaves);
      return true;
    }
    
    return false;
  }

  /**
   * Get leave statistics
   */
  getLeaveStats(employeeId?: string): {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  } {
    let leaves = this.getAllLeaves();
    
    if (employeeId) {
      leaves = leaves.filter(leave => leave.employeeId === employeeId);
    }

    return {
      total: leaves.length,
      pending: leaves.filter(leave => leave.status === LeaveStatus.PENDING).length,
      approved: leaves.filter(leave => leave.status === LeaveStatus.APPROVED).length,
      rejected: leaves.filter(leave => leave.status === LeaveStatus.REJECTED).length
    };
  }

  /**
   * Get leave type distribution
   */
  getLeaveTypeDistribution(): { type: string; count: number }[] {
    const leaves = this.getAllLeaves();
    const distribution: { [key: string]: number } = {};

    Object.values(LeaveType).forEach(type => {
      distribution[type] = leaves.filter(leave => leave.leaveType === type).length;
    });

    return Object.entries(distribution).map(([type, count]) => ({ type, count }));
  }
}
