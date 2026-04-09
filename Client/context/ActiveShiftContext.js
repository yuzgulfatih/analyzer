import React, { createContext, useState, useContext } from 'react';
import WorklogService from '../services/WorklogService';

const ActiveShiftContext = createContext();

export const ActiveShiftProvider = ({ children }) => {
  const [activeShift, setActiveShift] = useState(null);
  const [lastShiftTime, setLastShiftTime] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkActiveShift = async () => {
    try {
      const logs = await WorklogService.checkActiveShift();
      
      const activeLog = logs.find(log => log.endTime === null);
      setActiveShift(activeLog);

      const completedLogs = logs.filter(log => log.endTime !== null);
      if (completedLogs.length > 0) {
        const lastLog = completedLogs[completedLogs.length - 1];
        setLastShiftTime({
          start: new Date(lastLog.startTime),
          end: new Date(lastLog.endTime)
        });
      }
    } catch (error) {
      console.error('Error checking active shift:', error);
    }
  };

  const value = {
    activeShift,
    setActiveShift,
    lastShiftTime,
    setLastShiftTime,
    loading,
    setLoading,
    checkActiveShift
  };

  return (
    <ActiveShiftContext.Provider value={value}>
      {children}
    </ActiveShiftContext.Provider>
  );
};

export const useActiveShift = () => {
  const context = useContext(ActiveShiftContext);
  if (!context) {
    throw new Error('useActiveShift must be used within an ActiveShiftProvider');
  }
  return context;
}; 