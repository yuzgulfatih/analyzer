import { useState, useEffect } from "react";
import ScoreService from "../services/ScoreService";

function useFetchUserNegativePoints(userId, filter) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchUserScoreLogs() {
      setLoading(true);
      try {
        if (filter === "negative") {
          const data = await ScoreService.getNegativeUserScoreLogs(userId);
          // Sadece aktif score log'ları filtrele
          const activeLogs = data.filter(log => log.isActive !== false);
          setLogs(activeLogs);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (userId) {
      fetchUserScoreLogs();
    }
  }, [userId]);

  return { logs, loading, error };
}

export default useFetchUserNegativePoints;
