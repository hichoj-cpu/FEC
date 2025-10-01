
import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import LoginScreen from './components/LoginScreen';
import AdminDashboard from './components/AdminDashboard';
import EmployeeDashboard from './components/EmployeeDashboard';
import Header from './components/Header';
import { Role } from './types';

const AppContent: React.FC = () => {
    const { user } = useApp();

    if (!user) {
        return <LoginScreen />;
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <Header />
            <main className="p-4 sm:p-6 lg:p-8">
                {user.role === Role.Admin ? <AdminDashboard /> : <EmployeeDashboard />}
            </main>
        </div>
    );
};

const App: React.FC = () => {
    return (
        <AppProvider>
            <AppContent />
        </AppProvider>
    );
};

export default App;
