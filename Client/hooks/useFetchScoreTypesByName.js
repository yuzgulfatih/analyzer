import { useState, useEffect } from "react";
import ScoreService from "../services/ScoreService";

function useFetchScoreTypesByName(orderType) {
  const [scoreTypes, setScoreTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (orderType !== "alphabetical") {
      setScoreTypes([]);
      setLoading(false);
      return;
    }
    let isMounted = true;
    async function fetchScoreTypes() {
      setLoading(true);
      try {
        const scoreTypes = await ScoreService.getScoreTypeOrderByName();
        // Sadece aktif score type'ları filtrele
        const activeScoreTypes = scoreTypes.filter(scoreType => scoreType.isActive !== false);
        if (isMounted) setScoreTypes(activeScoreTypes);
      } catch (error) {
        if (isMounted) setError(error);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchScoreTypes();
    return () => { isMounted = false; };
  }, [orderType]);

  return { scoreTypes, loading, error };
}

export default useFetchScoreTypesByName;
