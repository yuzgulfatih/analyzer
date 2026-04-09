import { useState, useEffect } from "react";
import SurveyService from "../services/SurveyService";

function useFetchAnswers(surveyId, userId) {
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAnswers() {
      try {
        const result = await SurveyService.getAnswers(surveyId, userId); 
        // Sadece aktif cevapları filtrele
        const activeAnswers = result.filter(answer => answer.isActive !== false);
        setAnswers(activeAnswers);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    fetchAnswers();
  }, []);

  return { answers, loading, error };
}

export default useFetchAnswers;
