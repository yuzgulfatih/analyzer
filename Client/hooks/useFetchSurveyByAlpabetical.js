import { useState, useEffect } from 'react';
import SurveyService from '../services/SurveyService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const useFetchSurveyByAlpabetical = (orderType, refreshTrigger = 0) => {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchSurveys() {
      if (orderType !== "alphabetical") {
        if (isMounted) {
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        const response = await SurveyService.getSurveys();
        // Sadece aktif anketleri filtrele
        const activeSurveys = response.filter(survey => survey.isActive !== false);
        // Başlığa göre alfabetik sırala
        const sorted = activeSurveys.sort((a, b) => a.title.localeCompare(b.title, 'tr'));
        if (isMounted) {
          setSurveys(sorted);
          setError(null);
        }
      } catch (error) {
        if (isMounted) {
          setError(error);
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
  }, [orderType, refreshTrigger]);

  return { surveys, loading, error };
};

export default useFetchSurveyByAlpabetical;
