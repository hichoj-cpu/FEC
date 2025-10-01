import React from 'react';
import { LeaveRequest, LeaveStatus } from '../types';

interface LeaveHistoryTableProps {
    requests: LeaveRequest[];
}

const statusColorMap: { [key in LeaveStatus]: string } = {
    [LeaveStatus.Approved]: 'bg-status-approved/20 text-status-approved',
    [LeaveStatus.Pending]: 'bg-status-pending/20 text-status-pending',
    [LeaveStatus.Rejected]: 'bg-status-rejected/20 text-status-rejected',
};

const StatusBadge: React.FC<{ status: LeaveStatus }> = ({ status }) => (
    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColorMap[status]}`}>
        {status}
    </span>
);

const LeaveHistoryTable: React.FC<LeaveHistoryTableProps> = ({ requests }) => {
    if (requests.length === 0) {
        return <p className="text-center text-gray-500">No leave requests found.</p>;
    }

    // Sort requests by start date, most recent first
    const sortedRequests = [...requests].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());


    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Employee</th>
                        <th scope="col" className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Dates</th>
                        <th scope="col" className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Return Date</th>
                        <th scope="col" className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Type</th>
                        <th scope="col" className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Status</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {sortedRequests.map(req => {
                         const returnDate = new Date(req.endDate);
                         returnDate.setDate(returnDate.getDate() + 1);

                        return (
                            <tr key={req.id}>
                                <td className="px-6 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">{req.userName}</td>
                                <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                                    {new Date(req.startDate).toLocaleDateString()} - {new Date(req.endDate).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">{returnDate.toLocaleDateString()}</td>
                                <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">{req.type}</td>
                                <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                                    <StatusBadge status={req.status} />
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default LeaveHistoryTable;