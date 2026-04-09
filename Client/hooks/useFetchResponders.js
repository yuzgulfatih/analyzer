import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import SurveyService from "../services/SurveyService";

function useFetchResponders(surveyId) {
  const [responders, setResponders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchResponders() {
      try {
        const result = await SurveyService.getResponders(surveyId); 
        setResponders(result);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    fetchResponders();
  }, []);

  return { responders, loading, error };
}

export default useFetchResponders;
