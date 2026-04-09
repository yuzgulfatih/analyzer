import { useState } from "react";
import MachineService from "../services/MachineService";

const useDeleteMachine = (onSuccess) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const deleteMachine = async (machineId) => {
    try {
      setLoading(true);
      setError(null);
      setSuccessMessage(null);
      await MachineService.deleteMachine(machineId);
      setSuccessMessage("Machine deleted successfully.");
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  return { deleteMachine, loading, error, successMessage };
};

export default useDeleteMachine;
