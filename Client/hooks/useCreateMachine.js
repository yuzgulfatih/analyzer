import { useState } from "react";
import MachineService from "../services/MachineService";

const useCreateMachine = (onSuccess) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const createMachine = async (factoryId, machineName, speed) => {
    try {
      setLoading(true);
      setError(null);
      setSuccessMessage(null);
      await MachineService.createMachines(factoryId, machineName, speed);
      setSuccessMessage("Machine created successfully.");
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  return { createMachine, loading, error, successMessage };
};

export default useCreateMachine;
