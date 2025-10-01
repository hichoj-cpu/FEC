
import React, { useState } from 'react';
import { LeaveRequest, User, LeaveType } from '../types';

interface GanttChartProps {
    requests: LeaveRequest[];
    users: User[];
}

const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
const dayjs = (date: string | Date) => new Date(date); // Simple polyfill for date operations

const leaveTypeColors: { [key in LeaveType]: string } = {
    [LeaveType.Vacation]: 'bg-blue-500',
    [LeaveType.Sick]: 'bg-orange-500',
    [LeaveType.Maternity]: 'bg-purple-500',
    [LeaveType.Unpaid]: 'bg-gray-500',
};

const GanttChart: React.FC<GanttChartProps> = ({ requests, users }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const handlePrevMonth = () => {
        setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    };

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

    const numDays = getDaysInMonth(year, month);
    const startDateOfMonth = new Date(year, month, 1);

    const dates = Array.from({ length: numDays }).map((_, i) => {
        const date = new Date(startDateOfMonth);
        date.setDate(date.getDate() + i);
        return date;
    });

    const diffInDays = (d1: Date, d2: Date) => {
        const timeDiff = d1.getTime() - d2.getTime();
        return Math.floor(timeDiff / (1000 * 3600 * 24));
    };

    return (
        <div className="p-6 bg-white rounded-lg shadow-md">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-700">Team Leave Schedule</h3>
                <div className="flex items-center space-x-2">
                    <button onClick={handlePrevMonth} className="p-2 transition-colors duration-200 bg-gray-200 rounded-full hover:bg-gray-300 focus:outline-none">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <span className="w-40 text-lg font-medium text-center text-gray-800">{monthName}</span>
                    <button onClick={handleNextMonth} className="p-2 transition-colors duration-200 bg-gray-200 rounded-full hover:bg-gray-300 focus:outline-none">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                    </button>
                </div>
            </div>
            <div className="relative overflow-x-auto border border-gray-200 rounded-lg">
                <div className="grid" style={{ gridTemplateColumns: `200px repeat(${numDays}, minmax(40px, 1fr))`, minWidth: `${200 + numDays * 40}px` }}>
                    {/* Header: Employee Names & Dates */}
                     <div className="sticky left-0 z-10 p-2 font-semibold text-center text-gray-600 bg-gray-100 border-b border-r">Employee</div>
                    {dates.map((date, i) => (
                        <div key={i} className={`text-center border-b p-1 ${date.getDay() === 0 || date.getDay() === 6 ? 'bg-gray-100' : 'bg-gray-50'}`}>
                            <div className="text-xs text-gray-500">{date.toLocaleString('default', { weekday: 'short' }).charAt(0)}</div>
                            <div className={`text-sm font-medium ${date.getTime() === today.getTime() ? 'text-white bg-brand-primary rounded-full w-6 h-6 flex items-center justify-center mx-auto' : 'text-gray-700'}`}>
                                {date.getDate()}
                            </div>
                        </div>
                    ))}
                    
                    {/* User Rows */}
                    {users.map((user, userIndex) => (
                        <React.Fragment key={user.id}>
                            <div className="sticky left-0 z-10 p-3 font-medium text-gray-800 bg-white border-t border-r" style={{ gridRow: userIndex + 2 }}>
                                {user.name}
                            </div>
                            <div className="col-span-full" style={{ gridRow: userIndex + 2, gridColumn: `2 / span ${numDays}` }}>
                                <div className="relative w-full h-full grid" style={{ gridTemplateColumns: `repeat(${numDays}, minmax(40px, 1fr))`}}>
                                     {/* Grid lines */}
                                    {dates.map((_, i) => (
                                      <div key={i} className={`h-full border-r border-t ${ (i + 1) % 7 === 0 ? 'border-gray-300' : 'border-gray-200'}`}></div>
                                    ))}

                                    {/* Leave Bars */}
                                    {requests.filter(req => req.userId === user.id).map(req => {
                                        const reqStart = dayjs(req.startDate);
                                        reqStart.setHours(0,0,0,0);
                                        const reqEnd = dayjs(req.endDate);
                                        reqEnd.setHours(0,0,0,0);
                                        
                                        if (reqEnd < startDateOfMonth || reqStart > dates[dates.length - 1]) return null;

                                        const startDayIndex = Math.max(0, diffInDays(reqStart, startDateOfMonth));
                                        const endDayIndex = Math.min(numDays - 1, diffInDays(reqEnd, startDateOfMonth));
                                        const duration = endDayIndex - startDayIndex + 1;

                                        if (duration <= 0) return null;

                                        return (
                                            <div key={req.id}
                                                 className={`absolute h-8 top-1/2 -translate-y-1/2 rounded-md text-white text-xs flex items-center px-2 shadow-sm truncate ${leaveTypeColors[req.type]}`}
                                                 style={{
                                                     left: `calc(${startDayIndex} * (100% / ${numDays}))`,
                                                     width: `calc(${duration} * (100% / ${numDays}))`,
                                                 }}
                                                 title={`${req.type}: ${req.startDate} to ${req.endDate}`}>
                                                {req.type}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </React.Fragment>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default GanttChart;
