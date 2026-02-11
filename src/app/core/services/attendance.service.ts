import { Injectable } from '@angular/core';
import { Attendance, AttendanceStatus } from '../models';
import { LocalStorageService } from './local-storage.service';

const STORAGE_KEY = 'ems_attendance';

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  constructor(private localStorage: LocalStorageService) {}

  /**
   * Get all attendance records
   */
  getAllAttendance(): Attendance[] {
    return this.localStorage.getItem<Attendance[]>(STORAGE_KEY) || [];
  }

  /**
   * Get attendance by ID
   */
  getAttendanceById(id: string): Attendance | undefined {
    const records = this.getAllAttendance();
    return records.find(att => att.id === id);
  }

  /**
   * Get attendance by employee ID
   */
  getAttendanceByEmployee(employeeId: string): Attendance[] {
    const records = this.getAllAttendance();
    return records.filter(att => att.employeeId === employeeId);
  }

  /**
   * Get attendance by date
   */
  getAttendanceByDate(date: string): Attendance[] {
    const records = this.getAllAttendance();
    return records.filter(att => att.date === date);
  }

  /**
   * Mark attendance
   */
  markAttendance(attendanceData: Omit<Attendance, 'id'>): Attendance {
    const records = this.getAllAttendance();
    const id = `ATT-${attendanceData.employeeId}-${attendanceData.date}`;
    
    // Check if already exists
    const existingIndex = records.findIndex(att => att.id === id);
    
    const newAttendance: Attendance = {
      ...attendanceData,
      id
    };

    if (existingIndex !== -1) {
      records[existingIndex] = newAttendance;
    } else {
      records.push(newAttendance);
    }
    
    this.localStorage.setItem(STORAGE_KEY, records);
    return newAttendance;
  }

  /**
   * Update attendance
   */
  updateAttendance(id: string, attendanceData: Partial<Attendance>): Attendance | null {
    const records = this.getAllAttendance();
    const index = records.findIndex(att => att.id === id);
    
    if (index !== -1) {
      records[index] = { 
        ...records[index], 
        ...attendanceData 
      };
      this.localStorage.setItem(STORAGE_KEY, records);
      return records[index];
    }
    
    return null;
  }

  /**
   * Get attendance statistics for an employee
   */
  getEmployeeAttendanceStats(employeeId: string, days: number = 30): {
    totalDays: number;
    present: number;
    absent: number;
    halfDay: number;
    late: number;
    attendanceRate: number;
  } {
    const records = this.getAttendanceByEmployee(employeeId);
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const recentRecords = records.filter(att => {
      const attDate = new Date(att.date);
      return attDate >= startDate && attDate <= endDate;
    });

    const stats = {
      totalDays: recentRecords.length,
      present: recentRecords.filter(att => att.status === AttendanceStatus.PRESENT).length,
      absent: recentRecords.filter(att => att.status === AttendanceStatus.ABSENT).length,
      halfDay: recentRecords.filter(att => att.status === AttendanceStatus.HALF_DAY).length,
      late: recentRecords.filter(att => att.status === AttendanceStatus.LATE).length,
      attendanceRate: 0
    };

    if (stats.totalDays > 0) {
      stats.attendanceRate = Math.round((stats.present / stats.totalDays) * 100);
    }

    return stats;
  }

  /**
   * Get daily attendance statistics
   */
  getDailyStats(date: string): {
    total: number;
    present: number;
    absent: number;
    attendanceRate: number;
  } {
    const records = this.getAttendanceByDate(date);
    
    const stats = {
      total: records.length,
      present: records.filter(att => 
        att.status === AttendanceStatus.PRESENT || 
        att.status === AttendanceStatus.LATE
      ).length,
      absent: records.filter(att => att.status === AttendanceStatus.ABSENT).length,
      attendanceRate: 0
    };

    if (stats.total > 0) {
      stats.attendanceRate = Math.round((stats.present / stats.total) * 100);
    }

    return stats;
  }
}
