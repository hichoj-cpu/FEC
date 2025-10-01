import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User, Role } from '../types';

const EmployeeManagement: React.FC = () => {
    const { users, addUser, updateUser, deleteUser } = useApp();
    
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [joinDate, setJoinDate] = useState('');
    const [nextLeaveDate, setNextLeaveDate] = useState('');
    const [error, setError] = useState('');

    const employees = users.filter(u => u.role === Role.Employee);

    const handleEditClick = (user: User) => {
        setEditingUser(user);
        setName(user.name);
        setJoinDate(user.joinDate);
        setNextLeaveDate(user.nextLeaveDate || '');
        setPassword('');
        setIsFormOpen(true);
        setError('');
    };

    const handleAddNewClick = () => {
        setEditingUser(null);
        setName('');
        setPassword('');
        setJoinDate('');
        setNextLeaveDate('');
        setIsFormOpen(true);
        setError('');
    };

    const handleCancel = () => {
        setIsFormOpen(false);
        setEditingUser(null);
        setName('');
        setPassword('');
        setJoinDate('');
        setNextLeaveDate('');
        setError('');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!name || !joinDate) {
            setError('Name and Join Date are required.');
            return;
        }
        if (!editingUser && !password) {
            setError('Password is required for new employees.');
            return;
        }

        if (editingUser) {
            updateUser({
                ...editingUser,
                name,
                joinDate,
                nextLeaveDate: nextLeaveDate || undefined,
                ...(password && { password }),
            });
        } else {
            addUser({
                name,
                password,
                role: Role.Employee,
                joinDate,
                nextLeaveDate: nextLeaveDate || undefined,
            });
        }
        handleCancel();
    };

    const calculateCoefficient = (user: User): string => {
        if (!user.lastLeaveDate || !user.nextLeaveDate) {
            return 'N/A';
        }
        const last = new Date(user.lastLeaveDate).getTime();
        const next = new Date(user.nextLeaveDate).getTime();
        const diffDays = (next - last) / (1000 * 3600 * 24);
        const coefficient = diffDays / 365;
        return coefficient.toFixed(2);
    };

    return (
        <div className="p-6 bg-white rounded-lg shadow-md">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-700">Manage Employees</h3>
                {!isFormOpen && (
                    <button onClick={handleAddNewClick} className="px-4 py-2 text-sm font-medium text-white transition-colors duration-200 bg-brand-primary rounded-md hover:bg-brand-secondary">
                        Add Employee
                    </button>
                )}
            </div>

            {isFormOpen && (
                <form onSubmit={handleSubmit} className="p-4 mb-6 space-y-4 border rounded-lg bg-gray-50">
                    <h4 className="font-semibold">{editingUser ? 'Edit Employee' : 'Add New Employee'}</h4>
                    <div>
                        <label htmlFor="employeeName" className="block text-sm font-medium text-gray-700">Full Name</label>
                        <input type="text" id="employeeName" value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm" required />
                    </div>
                     <div>
                        <label htmlFor="joinDate" className="block text-sm font-medium text-gray-700">Join Date</label>
                        <input type="date" id="joinDate" value={joinDate} onChange={e => setJoinDate(e.target.value)} className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm" required />
                    </div>
                    <div>
                        <label htmlFor="employeePassword" className="block text-sm font-medium text-gray-700">Password</label>
                        <input type="password" id="employeePassword" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm" placeholder={editingUser ? 'Leave blank to keep current' : ''} />
                    </div>
                    <div>
                        <label htmlFor="nextLeaveDate" className="block text-sm font-medium text-gray-700">Next Leave Date (Manual Override)</label>
                        <input type="date" id="nextLeaveDate" value={nextLeaveDate} onChange={e => setNextLeaveDate(e.target.value)} className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm" />
                        {editingUser?.lastLeaveDate && <p className="mt-1 text-xs text-gray-500">Last leave was on {new Date(editingUser.lastLeaveDate).toLocaleDateString()}.</p>}
                    </div>

                    {error && <p className="text-sm text-red-600">{error}</p>}
                    <div className="flex justify-end space-x-2">
                        <button type="button" onClick={handleCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-brand-secondary rounded-md hover:bg-brand-accent">{editingUser ? 'Save Changes' : 'Add Employee'}</button>
                    </div>
                </form>
            )}

            <div className="overflow-x-auto">
                <table className="min-w-full text-sm divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-2 font-medium text-left text-gray-900 whitespace-nowrap">Name</th>
                            <th className="px-4 py-2 font-medium text-left text-gray-900 whitespace-nowrap">Join Date</th>
                            <th className="px-4 py-2 font-medium text-left text-gray-900 whitespace-nowrap">Last Leave</th>
                            <th className="px-4 py-2 font-medium text-left text-gray-900 whitespace-nowrap">Next Leave</th>
                            <th className="px-4 py-2 font-medium text-left text-gray-900 whitespace-nowrap">Coeff.</th>
                            <th className="px-4 py-2 font-medium text-left text-gray-900 whitespace-nowrap">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {employees.map(employee => (
                            <tr key={employee.id}>
                                <td className="px-4 py-2 font-medium text-gray-900 whitespace-nowrap">{employee.name}</td>
                                <td className="px-4 py-2 text-gray-700 whitespace-nowrap">{new Date(employee.joinDate).toLocaleDateString()}</td>
                                <td className="px-4 py-2 text-gray-700 whitespace-nowrap">{employee.lastLeaveDate ? new Date(employee.lastLeaveDate).toLocaleDateString() : 'N/A'}</td>
                                <td className="px-4 py-2 text-gray-700 whitespace-nowrap">{employee.nextLeaveDate ? new Date(employee.nextLeaveDate).toLocaleDateString() : 'N/A'}</td>
                                <td className="px-4 py-2 text-gray-700 whitespace-nowrap">{calculateCoefficient(employee)}</td>
                                <td className="px-4 py-2 whitespace-nowrap">
                                    <div className="flex items-center space-x-2">
                                        <button onClick={() => handleEditClick(employee)} className="px-3 py-1 font-semibold text-blue-700 transition-colors bg-blue-100 rounded-md text-xs hover:bg-blue-200">Edit</button>
                                        <button onClick={() => deleteUser(employee.id)} className="px-3 py-1 font-semibold text-red-700 transition-colors rounded-md text-xs bg-status-rejected/20 hover:bg-status-rejected/40">Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {employees.length === 0 && <p className="mt-4 text-center text-gray-500">No employees to display.</p>}
            </div>
        </div>
    );
};

export default EmployeeManagement;