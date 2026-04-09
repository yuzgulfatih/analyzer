import { useState } from "react";
import ScoreService from "../services/ScoreService";

const useScoreAssign = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const assignScores = async (userId, scoreTypeId, detail) => {
    if (!userId || !scoreTypeId || !detail) {
      setError("Please fill all fields");
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const response = await ScoreService.assignScores(
        userId,
        scoreTypeId,
        detail
      );
      setSuccessMessage(response.message || "Puan başarıyla atandı.");
    } catch (err) {
      setError("Puan atanırken bir hata oluştu");
      console.error("Error assigning scores:", err);
    } finally {
      setLoading(false);
    }
  };

  return { assignScores, loading, error, successMessage };
};

export default useScoreAssign;
