import SurveyService from "../services/SurveyService";
import { useState, useEffect } from "react";

function useFetchSurveyById(id) {
  const [survey, setSurvey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchSurvey() {
      try {
        const result = await SurveyService.getSurveyById(id);
        setSurvey(result);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    fetchSurvey();
  }, [id]);

  return { survey, loading, error };
}

export default useFetchSurveyById;
