// src/context/AuthContext.tsx
import { createContext, useState, useContext, useEffect } from 'react'; // <-- also import 'useEffect'
import type { ReactNode } from 'react';

// ... (Keep the IUser and IAuthContext interfaces as they are)

interface IUser {
  _id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  token: string;
}

interface IAuthContext {
  user: IUser | null;
  login: (userData: IUser) => void;
  logout: () => void;
}

const AuthContext = createContext<IAuthContext | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<IUser | null>(null);

  // === IMPORTANT NEW CODE ===
  // This runs when the app loads
  useEffect(() => {
    // Check if there is 'userInfo' data in local storage
    const storedUser = localStorage.getItem('userInfo');
    if (storedUser) {
      // If present, parse the JSON and set it in our global state
      setUser(JSON.parse(storedUser));
    }
  }, []); // If this dependency array '[]' is empty, it runs only once when the component mounts.

  // ==============================

  const login = (userData: IUser) => {
    // Set it in the global state
    setUser(userData);
    // Also save it to local storage (as a JSON string)
    localStorage.setItem('userInfo', JSON.stringify(userData));
  };

  const logout = () => {
    // Remove it from the global state
    setUser(null);
    // Also remove it from local storage
    localStorage.removeItem('userInfo');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  // ... (Keep this function as is)
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};