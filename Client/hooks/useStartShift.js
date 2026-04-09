import { useState } from 'react';
import WorklogService from '../services/WorklogService';

const useStartShift = ({ setActiveShift }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const startShift = async (machineId) => {
    if (!machineId) {
      setError('Please select a machine');
      return;
    }

    try {
      setLoading(true);
      const response = await WorklogService.startShift(machineId);
      setActiveShift(response);
    } catch (error) {
      setError(error);
      console.error('Error starting shift:', error);
    } finally {
      setLoading(false);
    }
  };

  return { startShift, loading, error };
};

export default useStartShift; 