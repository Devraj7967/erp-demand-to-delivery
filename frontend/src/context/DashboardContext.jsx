import { createContext, useContext, useEffect, useState } from 'react';
import { fetchDashboardSummaryRequest } from '../api/dashboardApi';
import { ERP_ROLES } from '../constants/auth';
import { useAuth } from './AuthContext';

const DashboardContext = createContext(null);

export const DashboardProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  const refreshDashboard = async () => {
    if (!isAuthenticated || user?.role === ERP_ROLES.SUPER_ADMIN) {
      setSummary(null);
      return null;
    }

    try {
      setLoading(true);
      const response = await fetchDashboardSummaryRequest();
      setSummary(response);
      return response;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role !== ERP_ROLES.SUPER_ADMIN) {
      refreshDashboard();
    } else {
      setSummary(null);
    }
  }, [isAuthenticated, user?.role]);

  return (
    <DashboardContext.Provider
      value={{
        summary,
        loading,
        refreshDashboard
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => useContext(DashboardContext);
