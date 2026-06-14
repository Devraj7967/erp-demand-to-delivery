import { createContext, useContext, useEffect, useState } from 'react';
import {
  getCurrentUserRequest,
  loginRequest,
  logoutRequest,
  registerCompanyRequest
} from '../api/authApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrapAuth = async () => {
      try {
        const response = await getCurrentUserRequest();
        setUser(response.user);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    bootstrapAuth();
  }, []);

  const login = async (credentials) => {
    const response = await loginRequest(credentials);
    setUser(response.user);
    return response.user;
  };

  const registerCompany = async (payload) => {
    const response = await registerCompanyRequest(payload);
    setUser(null);
    return response;
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } catch (error) {
      // Clearing local auth state is sufficient if the session has already expired.
    }

    setUser(null);
  };

  const hasRole = (roles = []) => {
    if (!user) {
      return false;
    }

    return roles.length === 0 || roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        registerCompany,
        logout,
        hasRole,
        isAuthenticated: Boolean(user)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
