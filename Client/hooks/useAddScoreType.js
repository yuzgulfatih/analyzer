import { useState } from "react";
import ScoreService from "../services/ScoreService";

const useAddScoreType = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const addScoreType = async (name, scores) => {
    if (!name || !scores) {
      setError("Please fill all fields");
      return false;
    }
    try {
      setLoading(true);
      setError(null);
      const response = await ScoreService.addScoreType(name, scores);
      setSuccessMessage(response.message || "Score type added successfully.");
      return true;
    } catch (err) {
      setError("Error adding score type");
      console.error("Error adding score type:", err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { addScoreType, loading, error, successMessage };
};

export default useAddScoreType;
