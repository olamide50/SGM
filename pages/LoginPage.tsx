import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useAppContext } from '../hooks/useAppContext';
import { Button } from '../components/common/Button';

const LoginPage: React.FC = () => {
  const { settings } = useAppContext();
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Redirect if login is not enabled or user is already logged in
    if (!settings.isLoginEnabled || isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [settings.isLoginEnabled, isAuthenticated, navigate]);

  const handlePinLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (settings.offlinePin && pin === settings.offlinePin) {
      setError('');
      login({ name: 'Offline User', email: '' });
    } else {
      setError('Invalid PIN. Please try again.');
    }
  };

  if (!settings.isLoginEnabled) {
    return null; // Render nothing while redirecting
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="p-8 bg-white rounded-lg shadow-xl w-full max-w-sm text-center">
        <h1 className="text-2xl font-bold text-primary mb-2">Student Grade Manager</h1>
        <p className="text-gray-600 mb-6">Please sign in to continue</p>
        
        {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4">{error}</p>}
        
        {settings.offlinePin ? (
          <form onSubmit={handlePinLogin} className="space-y-4">
            <div>
              <label htmlFor="pin" className="sr-only">PIN</label>
              <input
                type="password"
                id="pin"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter your offline PIN"
                maxLength={4}
                className="w-full px-4 py-2 text-center border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                required
              />
            </div>
            <Button type="submit" className="w-full">Login with PIN</Button>
          </form>
        ) : (
          <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded-md">
            Offline PIN not set up. Please go to Settings to create one.
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;