'use client';

import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useData } from '@/hooks/use-data';
import { useRouter, usePathname } from 'next/navigation';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { data } = useData();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    try {
      const user = JSON.parse(sessionStorage.getItem('currentUser'));
      if (user) {
        setCurrentUser(user);
      }
    } catch (error) {
      console.error("Failed to parse user from sessionStorage", error);
      sessionStorage.removeItem('currentUser');
    }
    setLoading(false);
  }, []);
  
  const login = useCallback((id, password) => {
    if (!data.users) return { success: false, message: "User data not loaded yet." };
    const user = data.users.find(u => u.id === id && u.password === password);
    if (user) {
      const userToStore = { id: user.id, name: user.name, role: user.role, batch: user.batch, department: user.department };
      setCurrentUser(userToStore);
      sessionStorage.setItem('currentUser', JSON.stringify(userToStore));
      return { success: true };
    }
    return { success: false, message: 'Invalid credentials' };
  }, [data.users]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    sessionStorage.removeItem('currentUser');
    router.push('/login');
  }, [router]);

  useEffect(() => {
    if (!loading && !currentUser && !pathname.startsWith('/login')) {
      router.push('/login');
    } else if (!loading && currentUser) {
        if (pathname.startsWith('/login')) {
            const { role } = currentUser;
            const targetDashboard = `/${role}/dashboard`;
            router.push(targetDashboard);
        } else if (!pathname.startsWith(`/${currentUser.role}`) && pathname !== '/') {
            // Redirect if user is on a page not for their role
            // This is a simple check, more complex logic might be needed
            const targetDashboard = `/${currentUser.role}/dashboard`;
            router.push(targetDashboard);
        }
    }
  }, [currentUser, loading, pathname, router]);

  const value = { currentUser, login, logout, loading };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
