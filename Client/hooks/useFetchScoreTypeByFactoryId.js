import { useState, useEffect } from "react";
import ScoreTypeService from "../services/ScoreService";

const useFetchScoreTypeByFactoryId = (refreshTrigger) => {
  const [scoreTypes, setScoreTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchScoreTypes = async () => {
      try {
        setLoading(true);
        const data = await ScoreTypeService.getScoreTypes();
        // Sadece aktif score type'ları filtrele
        const activeScoreTypes = data.filter(scoreType => scoreType.isActive !== false);
        setScoreTypes(activeScoreTypes);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchScoreTypes();
  }, [refreshTrigger]);

  return { scoreTypes, loading, error };
};

export default useFetchScoreTypeByFactoryId;
