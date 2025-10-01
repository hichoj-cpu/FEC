
import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect } from 'react';
import { User, LeaveRequest, LeaveStatus, LeaveType } from '../types';
import { USERS, INITIAL_LEAVE_REQUESTS } from '../constants';

// sql.js is loaded from CDN, so we declare it globally
declare global {
    interface Window {
        initSqlJs(config: { locateFile: (file: string) => string }): Promise<any>;
    }
}

const sanitize = (str: string | null | undefined): string => {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
};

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
    isLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [db, setDb] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    const [user, setUser] = useState<User | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);

    const mapSqlResultToObjects = <T,>(result: any): T[] => {
        if (!result || result.length === 0) return [];
        const { columns, values } = result[0];
        return values.map((row: any[]) => {
            const obj: any = {};
            columns.forEach((col: string, index: number) => {
                obj[col] = row[index];
            });
            return obj as T;
        });
    }

    const fetchData = useCallback(async () => {
        if (!db) return;
        try {
            const usersRes = db.exec("SELECT * FROM users");
            setUsers(mapSqlResultToObjects<User>(usersRes));

            const leaveRequestsRes = db.exec("SELECT * FROM leave_requests");
            setLeaveRequests(mapSqlResultToObjects<LeaveRequest>(leaveRequestsRes));
        } catch (e) {
            console.error("Failed to fetch data:", e)
        }
    }, [db]);

    useEffect(() => {
        const initDb = async () => {
            try {
                const SQL = await window.initSqlJs({
                    locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`
                });
                const newDb = new SQL.Database();

                newDb.run(`
                    CREATE TABLE IF NOT EXISTS users (
                        id INTEGER PRIMARY KEY,
                        name TEXT,
                        role TEXT,
                        password TEXT,
                        joinDate TEXT,
                        lastLeaveDate TEXT,
                        nextLeaveDate TEXT
                    );
                `);

                newDb.run(`
                    CREATE TABLE IF NOT EXISTS leave_requests (
                        id INTEGER PRIMARY KEY,
                        userId INTEGER,
                        userName TEXT,
                        startDate TEXT,
                        endDate TEXT,
                        type TEXT,
                        reason TEXT,
                        status TEXT,
                        FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
                    );
                `);
                
                const userCount = newDb.exec("SELECT COUNT(*) FROM users");
                if (userCount[0].values[0][0] === 0) {
                    USERS.forEach(u => {
                        newDb.run(
                            "INSERT INTO users (id, name, role, password, joinDate, lastLeaveDate, nextLeaveDate) VALUES (?, ?, ?, ?, ?, ?, ?)",
                            [u.id, u.name, u.role, u.password, u.joinDate, u.lastLeaveDate, u.nextLeaveDate]
                        );
                    });
                    INITIAL_LEAVE_REQUESTS.forEach(r => {
                        newDb.run(
                            "INSERT INTO leave_requests (id, userId, userName, startDate, endDate, type, reason, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                            [r.id, r.userId, r.userName, r.startDate, r.endDate, r.type, r.reason, r.status]
                        );
                    });
                }

                setDb(newDb);
            } catch (err) {
                console.error("Database initialization failed:", err);
                setIsLoading(false);
            }
        };

        initDb();
    }, []);

    useEffect(() => {
        if (db) {
            fetchData().finally(() => setIsLoading(false));
        }
    }, [db, fetchData]);


    const login = useCallback((userId: number, password?: string): boolean => {
        if (!db) return false;
        const stmt = db.prepare("SELECT * FROM users WHERE id = :id AND password = :password");
        stmt.bind({ ':id': userId, ':password': password });
        if (stmt.step()) {
            const loggedInUser = stmt.getAsObject() as User;
            setUser(loggedInUser);
            stmt.free();
            return true;
        }
        stmt.free();
        return false;
    }, [db]);

    const logout = useCallback(() => {
        setUser(null);
    }, []);

    const addUser = useCallback((newUser: Omit<User, 'id'>) => {
        if(!db) return;
        db.run(
            "INSERT INTO users (name, role, password, joinDate, lastLeaveDate, nextLeaveDate) VALUES (:name, :role, :password, :joinDate, :lastLeaveDate, :nextLeaveDate)",
            {
                ':name': sanitize(newUser.name),
                ':role': newUser.role,
                ':password': newUser.password,
                ':joinDate': newUser.joinDate,
                ':lastLeaveDate': newUser.lastLeaveDate || null,
                ':nextLeaveDate': newUser.nextLeaveDate || null,
            }
        );
        fetchData();
    }, [db, fetchData]);

    const updateUser = useCallback((updatedUser: User) => {
        if(!db) return;
        const sanitizedName = sanitize(updatedUser.name);
        db.run(
            "UPDATE users SET name = :name, password = :password, joinDate = :joinDate, lastLeaveDate = :lastLeaveDate, nextLeaveDate = :nextLeaveDate WHERE id = :id",
            {
                ':id': updatedUser.id,
                ':name': sanitizedName,
                ':password': updatedUser.password,
                ':joinDate': updatedUser.joinDate,
                ':lastLeaveDate': updatedUser.lastLeaveDate || null,
                ':nextLeaveDate': updatedUser.nextLeaveDate || null,
            }
        );
        // Also update userName in leave requests if name changed
        db.run("UPDATE leave_requests SET userName = :userName WHERE userId = :userId", { ':userName': sanitizedName, ':userId': updatedUser.id });

        // If the currently logged in user is the one being updated, refresh their session data
        if(user && user.id === updatedUser.id) {
            setUser({ ...updatedUser, name: sanitizedName });
        }

        fetchData();
    }, [db, fetchData, user]);

    const deleteUser = useCallback((userId: number) => {
        if(!db) return;
        db.run("DELETE FROM users WHERE id = :id", { ':id': userId });
        fetchData();
    }, [db, fetchData]);

    const addLeaveRequest = useCallback((request: Omit<LeaveRequest, 'id' | 'status' | 'userId' | 'userName'>) => {
        if (!user || !db) return;
        db.run(
            "INSERT INTO leave_requests (userId, userName, startDate, endDate, type, reason, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [user.id, user.name, request.startDate, request.endDate, request.type, sanitize(request.reason), LeaveStatus.Pending]
        );
        fetchData();
    }, [user, db, fetchData]);

    const updateLeaveStatus = useCallback((requestId: number, status: LeaveStatus) => {
        if(!db) return;
        db.run("UPDATE leave_requests SET status = :status WHERE id = :id", { ':status': status, ':id': requestId });
        
        if (status === LeaveStatus.Approved) {
            const reqRes = db.exec("SELECT * FROM leave_requests WHERE id = :id", { ':id': requestId });
            const approvedRequest = mapSqlResultToObjects<LeaveRequest>(reqRes)[0];
            
            if (approvedRequest) {
                const userRes = db.exec("SELECT * FROM users WHERE id = :id", { ':id': approvedRequest.userId });
                const userToUpdate = mapSqlResultToObjects<User>(userRes)[0];
                
                if (userToUpdate) {
                    const lastLeaveDate = userToUpdate.lastLeaveDate ? new Date(userToUpdate.lastLeaveDate) : new Date(0);
                    const currentLeaveEndDate = new Date(approvedRequest.endDate);
                    
                    if (currentLeaveEndDate > lastLeaveDate) {
                        const nextLeaveDate = new Date(currentLeaveEndDate);
                        nextLeaveDate.setDate(nextLeaveDate.getDate() + 365);
                        
                        db.run("UPDATE users SET lastLeaveDate = :lastLeaveDate, nextLeaveDate = :nextLeaveDate WHERE id = :id", {
                            ':lastLeaveDate': approvedRequest.endDate,
                            ':nextLeaveDate': nextLeaveDate.toISOString().split('T')[0],
                            ':id': userToUpdate.id,
                        });
                    }
                }
            }
        }
        fetchData();
    }, [db, fetchData]);
    
    return (
        <AppContext.Provider value={{ user, users, login, logout, leaveRequests, addLeaveRequest, updateLeaveStatus, addUser, updateUser, deleteUser, isLoading }}>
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
