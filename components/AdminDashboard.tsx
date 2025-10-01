import React from 'react';
import { useApp } from '../context/AppContext';
import { LeaveRequest, LeaveStatus } from '../types';
import GanttChart from './GanttChart';
import LeaveHistoryTable from './LeaveHistoryTable';
import EmployeeManagement from './EmployeeManagement';
import AdminSettings from './AdminSettings';

const PendingRequests: React.FC<{ requests: LeaveRequest[], onUpdate: (id: number, status: LeaveStatus) => void }> = ({ requests, onUpdate }) => (
    <div className="p-6 bg-white rounded-lg shadow-md">
        <h3 className="mb-4 text-xl font-semibold text-gray-700">Pending Leave Requests</h3>
        {requests.length === 0 ? (
            <p className="text-gray-500">No pending requests at the moment.</p>
        ) : (
            <div className="space-y-4">
                {requests.map(req => (
                    <div key={req.id} className="p-4 border rounded-lg">
                        <div className="flex flex-wrap items-center justify-between">
                            <div>
                                <p className="font-bold">{req.userName}</p>
                                <p className="text-sm text-gray-600">{req.type}: {new Date(req.startDate).toDateString()} - {new Date(req.endDate).toDateString()}</p>
                                <p className="mt-1 text-sm text-gray-500 italic">"{req.reason}"</p>
                            </div>
                            <div className="flex mt-2 space-x-2 sm:mt-0">
                                <button onClick={() => onUpdate(req.id, LeaveStatus.Approved)} className="px-3 py-1 text-sm text-white rounded-md bg-status-approved hover:bg-green-600">Approve</button>
                                <button onClick={() => onUpdate(req.id, LeaveStatus.Rejected)} className="px-3 py-1 text-sm text-white rounded-md bg-status-rejected hover:bg-red-600">Reject</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
);

const AdminDashboard: React.FC = () => {
    const { users, leaveRequests, updateLeaveStatus } = useApp();
    const pendingRequests = leaveRequests.filter(req => req.status === LeaveStatus.Pending);
    const approvedRequests = leaveRequests.filter(req => req.status === LeaveStatus.Approved);
    const nonAdminUsers = users.filter(u => u.role !== 'Admin');

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-gray-800">Admin Dashboard</h2>
            <div className="grid grid-cols-1 gap-8 xl:grid-cols-3">
                <div className="space-y-8 xl:col-span-2">
                     <GanttChart requests={approvedRequests} users={nonAdminUsers} />
                     <div className="p-6 bg-white rounded-lg shadow-md">
                         <h3 className="mb-4 text-xl font-semibold text-gray-700">Full Leave History</h3>
                         <LeaveHistoryTable requests={leaveRequests} />
                    </div>
                </div>
                <div className="space-y-8 xl:col-span-1">
                     <PendingRequests requests={pendingRequests} onUpdate={updateLeaveStatus} />
                     <EmployeeManagement />
                     <AdminSettings />
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;