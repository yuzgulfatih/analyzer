import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import SurveyService from "../services/SurveyService";

function useFetchAllSurveys(refreshTrigger = 0) {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchSurveys() {
      try {
        setLoading(true);
        const result = await SurveyService.getSurveys();
        if (isMounted) {
          // Sadece aktif anketleri filtrele
          const activeSurveys = result.filter(survey => survey.isActive !== false);
          setSurveys(activeSurveys);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchSurveys();

    return () => {
      isMounted = false;
    };
  }, [refreshTrigger]);

  return { surveys, loading, error };
}

export default useFetchAllSurveys;
