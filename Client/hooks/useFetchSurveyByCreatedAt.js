import { useState, useEffect } from 'react';
import SurveyService from '../services/SurveyService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const useFetchSurveyByCreatedAt = (orderType, refreshTrigger = 0) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [surveys, setSurveys] = useState([]);

  useEffect(() => {
    let isMounted = true;

    async function fetchSurveys() {
      if (orderType !== "createdAt") {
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
        // Tarihe göre azalan sırala
        const sorted = activeSurveys.sort((a, b) => new Date(b.createDate) - new Date(a.createDate));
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

export default useFetchSurveyByCreatedAt;
    
