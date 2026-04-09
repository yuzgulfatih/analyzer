import { useState, useEffect } from "react";
import ScoreService from "../services/ScoreService";

const useFetchUserScoreLogs = (userId) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserScoreLogs = async () => {
      try {
        setLoading(true);
        const data = await ScoreService.getUserScoreLogs(userId);
        // Sadece aktif score log'ları filtrele
        const activeLogs = data.filter(log => log.isActive !== false);
        setLogs(activeLogs);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchUserScoreLogs();
    }
  }, [userId]);

  return { logs, loading, error };
};

export default useFetchUserScoreLogs;
