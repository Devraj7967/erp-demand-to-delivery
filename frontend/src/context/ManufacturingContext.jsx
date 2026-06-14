import { createContext, useContext, useEffect, useState } from 'react';
import { fetchManufacturingLookupsRequest } from '../api/manufacturingOrderApi';
import { canAccessManufacturingWorkspace } from '../constants/auth';
import { useAuth } from './AuthContext';

const ManufacturingContext = createContext(null);

export const ManufacturingProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [lookups, setLookups] = useState({
    products: [],
    componentProducts: [],
    boms: [],
    workCenters: [],
    users: []
  });
  const [loadingLookups, setLoadingLookups] = useState(false);

  const canAccessManufacturing = canAccessManufacturingWorkspace(user);

  const refreshLookups = async () => {
    if (!isAuthenticated || !canAccessManufacturing) {
      setLookups({
        products: [],
        componentProducts: [],
        boms: [],
        workCenters: [],
        users: []
      });
      return null;
    }

    try {
      setLoadingLookups(true);
      const response = await fetchManufacturingLookupsRequest();
      setLookups(response);
      return response;
    } finally {
      setLoadingLookups(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && canAccessManufacturing) {
      refreshLookups();
    }
  }, [isAuthenticated, canAccessManufacturing]);

  return (
    <ManufacturingContext.Provider
      value={{
        ...lookups,
        loadingLookups,
        refreshLookups
      }}
    >
      {children}
    </ManufacturingContext.Provider>
  );
};

export const useManufacturing = () => useContext(ManufacturingContext);
