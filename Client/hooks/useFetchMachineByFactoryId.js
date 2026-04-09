import { useState, useEffect, useCallback } from 'react';
import MachineService from '../services/MachineService';

const useFetchMachineByFactoryId = () => {
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMachines = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await MachineService.getMachinesByFactoryId();
      // Sadece aktif makineleri filtrele
      const activeMachines = (response.data || []).filter(machine => machine.isActive !== false);
      setMachines(activeMachines);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(() => {
    fetchMachines();
  }, [fetchMachines]);

  useEffect(() => {
    fetchMachines();
  }, [fetchMachines]);

  return { machines, loading, error, refresh };
};

export default useFetchMachineByFactoryId; 