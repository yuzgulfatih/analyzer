import { useState } from "react";
import ScoreService from "../services/ScoreService";

const useDeleteScoreType = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const deleteScoreType = async (scoreTypeId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await ScoreService.deleteScoreType(scoreTypeId);
      setSuccessMessage(response.message || "Score type deleted successfully.");
    } catch (err) {
      setError("Error deleting score type");
      console.error("Error deleting score type:", err);
    } finally {
      setLoading(false);
    }
  };

  return { deleteScoreType, loading, error, successMessage };
};

export default useDeleteScoreType;
