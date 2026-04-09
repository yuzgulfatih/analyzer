import { useState } from "react";
import MachineService from "../services/MachineService";

const useUpdateMachine = (onSuccess) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const updateMachine = async (machineId, machineName, speed) => {
    try {
      setLoading(true);
      setError(null);
      setSuccessMessage(null);
      await MachineService.updateMachine(machineId, machineName, speed);
      setSuccessMessage("Machine updated successfully.");
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  return { updateMachine, loading, error, successMessage };
};

export default useUpdateMachine;
