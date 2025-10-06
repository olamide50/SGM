import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '../types';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_SESSION_KEY = 'sgm_auth_session';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const session = sessionStorage.getItem(AUTH_SESSION_KEY);
      if (session) {
        const parsedSession = JSON.parse(session);
        if (parsedSession.user) {
          setUser(parsedSession.user);
          setIsAuthenticated(true);
        }
      }
    } catch (error) {
      console.error("Could not restore session", error);
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    }
  }, []);

  const login = useCallback((userData: User) => {
    setUser(userData);
    setIsAuthenticated(true);
    sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify({ user: userData }));
    navigate('/');
  }, [navigate]);

  const logout = useCallback(() => {
    setUser(null);
    setIsAuthenticated(false);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    navigate('/login');
  }, [navigate]);

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};