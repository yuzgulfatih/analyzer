import { useState } from "react";
import SurveyService from "../services/SurveyService";

const useDeleteUserAllAnswer = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const deleteUserAllAnswer = async (surveyId, userId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await SurveyService.deleteUserAllAnswer(surveyId, userId);
      setSuccessMessage(response.message || "Score type deleted successfully.");
    } catch (err) {
      setError("Error deleting survey");
      console.error("Error deleting survey:", err);
    } finally {
      setLoading(false);
    }
  };

  return { deleteUserAllAnswer, loading, error, successMessage };
};

export default useDeleteUserAllAnswer;
