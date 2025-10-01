import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';
import { User, LeaveRequest, LeaveStatus, LeaveType } from '../types';
import { USERS, INITIAL_LEAVE_REQUESTS } from '../constants';

interface AppContextType {
    user: User | null;
    users: User[];
    login: (userId: number, password?: string) => boolean;
    logout: () => void;
    leaveRequests: LeaveRequest[];
    addLeaveRequest: (request: Omit<LeaveRequest, 'id' | 'status' | 'userId' | 'userName'>) => void;
    updateLeaveStatus: (requestId: number, status: LeaveStatus) => void;
    addUser: (user: Omit<User, 'id'>) => void;
    updateUser: (user: User) => void;
    deleteUser: (userId: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [users, setUsers] = useState<User[]>(USERS);
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS);

    const login = useCallback((userId: number, password?: string): boolean => {
        const selectedUser = users.find(u => u.id === userId);
        if (selectedUser && selectedUser.password === password) {
            setUser(selectedUser);
            return true;
        }
        return false;
    }, [users]);

    const logout = useCallback(() => {
        setUser(null);
    }, []);

    const addUser = useCallback((newUser: Omit<User, 'id'>) => {
        setUsers(prev => [...prev, { ...newUser, id: Date.now() }]);
    }, []);

    const updateUser = useCallback((updatedUser: User) => {
        setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
        // Also update userName in leave requests if name changed
        setLeaveRequests(prev => prev.map(req => req.userId === updatedUser.id ? { ...req, userName: updatedUser.name } : req));
    }, []);

    const deleteUser = useCallback((userId: number) => {
        setUsers(prev => prev.filter(u => u.id !== userId));
        // Also delete their leave requests
        setLeaveRequests(prev => prev.filter(req => req.userId !== userId));
    }, []);

    const addLeaveRequest = useCallback((request: Omit<LeaveRequest, 'id' | 'status' | 'userId' | 'userName'>) => {
        if (!user) return;
        const newRequest: LeaveRequest = {
            ...request,
            id: Date.now(),
            status: LeaveStatus.Pending,
            userId: user.id,
            userName: user.name,
        };
        setLeaveRequests(prev => [...prev, newRequest]);
    }, [user]);

    const updateLeaveStatus = useCallback((requestId: number, status: LeaveStatus) => {
        setLeaveRequests(prevReqs => {
            const updatedReqs = prevReqs.map(req =>
                req.id === requestId ? { ...req, status } : req
            );

            if (status === LeaveStatus.Approved) {
                const approvedRequest = updatedReqs.find(req => req.id === requestId);
                if (approvedRequest) {
                    setUsers(prevUsers => {
                        return prevUsers.map(u => {
                            if (u.id === approvedRequest.userId) {
                                const lastLeaveDate = u.lastLeaveDate ? new Date(u.lastLeaveDate) : new Date(0);
                                const currentLeaveEndDate = new Date(approvedRequest.endDate);
                                
                                if (currentLeaveEndDate > lastLeaveDate) {
                                    const nextLeaveDate = new Date(currentLeaveEndDate);
                                    nextLeaveDate.setDate(nextLeaveDate.getDate() + 365);
                                    
                                    return {
                                        ...u,
                                        lastLeaveDate: approvedRequest.endDate,
                                        nextLeaveDate: nextLeaveDate.toISOString().split('T')[0],
                                    };
                                }
                            }
                            return u;
                        });
                    });
                }
            }
            return updatedReqs;
        });
    }, []);
    
    return (
        <AppContext.Provider value={{ user, users, login, logout, leaveRequests, addLeaveRequest, updateLeaveStatus, addUser, updateUser, deleteUser }}>
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
};