
import React from 'react';
import { useApp } from '../context/AppContext';

const Header: React.FC = () => {
    const { user, logout } = useApp();

    return (
        <header className="bg-brand-primary shadow-md">
            <div className="container px-4 py-4 mx-auto sm:px-6 lg:px-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/></svg>
                        <h1 className="text-xl font-bold text-white">Zenith Leave</h1>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="text-right text-white">
                            <p className="text-sm font-medium">{user?.name}</p>
                            <p className="text-xs text-gray-200">{user?.role}</p>
                        </div>
                        <button
                            onClick={logout}
                            className="px-3 py-2 text-sm font-medium text-white transition-colors duration-200 bg-brand-secondary rounded-md hover:bg-brand-accent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-primary focus:ring-white"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
