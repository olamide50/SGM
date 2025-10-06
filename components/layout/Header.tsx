import React from 'react';
import { useAppContext } from '../../hooks/useAppContext';
import { useAuth } from '../../hooks/useAuth';
import { LogoutIcon } from '../icons/LogoutIcon';
import { Button } from '../common/Button';

export const Header: React.FC = () => {
  const { settings } = useAppContext();
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <header className="bg-primary text-white shadow-md p-4 flex justify-between items-center">
      <div className="flex items-center space-x-4">
        {settings.institutionLogo && (
          <img 
            src={settings.institutionLogo} 
            alt="Institution Logo" 
            className="h-10 w-10 object-contain rounded-full bg-white p-1"
          />
        )}
        <h1 className="text-2xl font-bold">Student Grade Manager (SGM)</h1>
      </div>
      {isAuthenticated && user && (
        <div className="flex items-center space-x-4">
          <span className="hidden sm:inline">Welcome, {user.name.split(' ')[0]}</span>
          <Button onClick={logout} variant="secondary" className="!px-3 !py-2 flex items-center space-x-2">
            <LogoutIcon className="w-5 h-5" />
            <span className="hidden md:inline">Logout</span>
          </Button>
        </div>
      )}
    </header>
  );
};