
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LeaveType } from '../types';

const LeaveRequestForm: React.FC = () => {
    const { addLeaveRequest } = useApp();
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [type, setType] = useState<LeaveType>(LeaveType.Vacation);
    const [reason, setReason] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!startDate || !endDate || !reason) {
            setError('All fields are required.');
            return;
        }
        if (new Date(startDate) > new Date(endDate)) {
            setError('End date cannot be before start date.');
            return;
        }

        addLeaveRequest({ startDate, endDate, type, reason });
        setSuccess('Leave request submitted successfully!');
        
        // Reset form
        setStartDate('');
        setEndDate('');
        setType(LeaveType.Vacation);
        setReason('');
    };

    return (
        <div className="p-6 bg-white rounded-lg shadow-md">
            <h3 className="mb-4 text-xl font-semibold text-gray-700">Request Leave</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Start Date</label>
                    <input type="date" id="startDate" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-brand-secondary focus:border-brand-secondary" />
                </div>
                <div>
                    <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">End Date</label>
                    <input type="date" id="endDate" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-brand-secondary focus:border-brand-secondary" />
                </div>
                <div>
                    <label htmlFor="leaveType" className="block text-sm font-medium text-gray-700">Leave Type</label>
                    <select id="leaveType" value={type} onChange={e => setType(e.target.value as LeaveType)} className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-brand-secondary focus:border-brand-secondary">
                        {Object.values(LeaveType).map(lt => <option key={lt} value={lt}>{lt}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="reason" className="block text-sm font-medium text-gray-700">Reason</label>
                    <textarea id="reason" value={reason} onChange={e => setReason(e.target.value)} rows={3} className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-brand-secondary focus:border-brand-secondary"></textarea>
                </div>
                {error && <p className="text-sm text-red-600">{error}</p>}
                {success && <p className="text-sm text-green-600">{success}</p>}
                <div>
                    <button type="submit" className="w-full px-4 py-2 font-medium text-white transition-colors duration-200 border border-transparent rounded-md bg-brand-primary hover:bg-brand-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-accent">
                        Submit Request
                    </button>
                </div>
            </form>
        </div>
    );
};

export default LeaveRequestForm;
