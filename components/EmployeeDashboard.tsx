
import React from 'react';
import { useApp } from '../context/AppContext';
import LeaveRequestForm from './LeaveRequestForm';
import LeaveHistoryTable from './LeaveHistoryTable';

const EmployeeDashboard: React.FC = () => {
    const { user, leaveRequests } = useApp();

    const employeeRequests = leaveRequests.filter(req => req.userId === user?.id);

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-gray-800">Welcome, {user?.name}!</h2>
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <div className="lg:col-span-1">
                    <LeaveRequestForm />
                </div>
                <div className="lg:col-span-2">
                    <div className="p-6 bg-white rounded-lg shadow-md">
                         <h3 className="mb-4 text-xl font-semibold text-gray-700">My Leave History</h3>
                         <LeaveHistoryTable requests={employeeRequests} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeeDashboard;
