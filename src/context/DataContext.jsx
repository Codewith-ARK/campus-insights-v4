'use client';

import React, { createContext, useState, useEffect, useCallback } from 'react';
import { initializeData } from '@/lib/data';

const DataContext = createContext(null);

const tableNames = ['users', 'teachers', 'courses', 'forms', 'responses'];

export const DataProvider = ({ children }) => {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);

  const refreshData = useCallback(() => {
    if (typeof window !== 'undefined') {
        initializeData();
        const allData = {};
        tableNames.forEach(name => {
            try {
                allData[name] = JSON.parse(localStorage.getItem(name) || '[]');
            } catch (e) {
                console.error(`Failed to parse ${name} from localStorage`, e);
                allData[name] = [];
            }
        });
        setData(allData);
        setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const updateTable = useCallback((tableName, newTableData) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem(tableName, JSON.stringify(newTableData));
        setData(prevData => ({
            ...prevData,
            [tableName]: newTableData
        }));
    }
  }, []);

  const value = { data, loading, refreshData, updateTable };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export default DataContext;
