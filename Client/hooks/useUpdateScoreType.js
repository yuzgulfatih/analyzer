import { useState } from "react";
import ScoreService from "../services/ScoreService";

const useUpdateScoreType = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const updateScoreType = async (selectedScoreType, name, point) => {
    if (!name && !point) {
      setError("Değişiklik yapmadınız.");
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const response = await ScoreService.updateScoreType(
        selectedScoreType,
        name,
        point
      );
      console.log("Score type updated successfully.");
      setSuccessMessage("Score type updated successfully.");
      return response; // Bu satırda doğru yanıt döndürülüyor.
    } catch (err) {
      setError("Error updating score type");
      console.error("Error updating score type:", err);
    } finally {
      setLoading(false);
    }
  };

  return { updateScoreType, loading, error, successMessage };
};

export default useUpdateScoreType;
