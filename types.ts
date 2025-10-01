export enum Role {
    Employee = 'Employee',
    Admin = 'Admin',
}

export enum LeaveStatus {
    Pending = 'Pending',
    Approved = 'Approved',
    Rejected = 'Rejected',
}

export enum LeaveType {
    Vacation = 'Vacation',
    Sick = 'Sick Leave',
    Unpaid = 'Unpaid Leave',
    Maternity = 'Maternity Leave',
}

export interface User {
    id: number;
    name: string;
    role: Role;
    password?: string;
    joinDate: string;
    lastLeaveDate?: string;
    nextLeaveDate?: string;
}

export interface LeaveRequest {
    id: number;
    userId: number;
    userName: string;
    startDate: string;
    endDate: string;
    type: LeaveType;
    reason: string;
    status: LeaveStatus;
}