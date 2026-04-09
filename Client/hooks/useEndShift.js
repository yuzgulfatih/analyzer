import { useState } from 'react';
import WorklogService from '../services/WorklogService';

const useEndShift = ({ activeShift, checkActiveShift }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const endShift = async () => {
    try {
      setLoading(true);
      await WorklogService.endShift(activeShift.id);
      await checkActiveShift();
    } catch (error) {
      setError(error);
      console.error('Error ending shift:', error);
    } finally {
      setLoading(false);
    }
  };

  return { endShift, loading, error };
};

export default useEndShift;