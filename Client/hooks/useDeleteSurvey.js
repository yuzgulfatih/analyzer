import { useState } from "react";
import SurveyService from "../services/SurveyService";

const useDeleteSurvey = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const deleteSurvey = async (surveyId, onSuccess) => {
    try {
      setLoading(true);
      setError(null);
      const response = await SurveyService.deleteSurvey(surveyId);
      setSuccessMessage(response.message || "Survey deleted successfully.");
      
      // Call the success callback if provided
      if (onSuccess && typeof onSuccess === 'function') {
        onSuccess();
      }
    } catch (err) {
      setError("Error deleting survey");
      console.error("Error deleting survey:", err);
    } finally {
      setLoading(false);
    }
  };

  return { deleteSurvey, loading, error, successMessage };
};

export default useDeleteSurvey;
