import { createContext, useContext, useEffect, useState } from 'react';
import { IS_DEMO_DATA } from '../config/env';
import {
  getCurrentSession,
  loginStudent,
  logoutStudent,
  registerStudent,
} from '../services/authService';

// AuthContext shares the logged-in student profile across every screen
// without passing props down manually through many components.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore the saved local demo session when the app starts (or reloads on Web).
  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const savedUser = await getCurrentSession();
        if (isMounted && savedUser) {
          setUser(savedUser);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();
    return () => {
      isMounted = false;
    };
  }, []);

  async function register(formValues) {
    const newStudent = await registerStudent(formValues);
    setUser(newStudent);
    return newStudent;
  }

  async function login(credentials) {
    const signedInStudent = await loginStudent(credentials);
    setUser(signedInStudent);
    return signedInStudent;
  }

  async function logout() {
    await logoutStudent();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        isDemoData: IS_DEMO_DATA,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an <AuthProvider>.');
  }
  return context;
}
