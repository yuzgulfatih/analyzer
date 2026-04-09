import { useState } from "react";
import SurveyService from "../services/SurveyService";

const useDeleteUserAnswer = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const deleteUserAnswer = async (questionId, userId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await SurveyService.deleteUserAnswer(questionId, userId);
      setSuccessMessage(response.message || "Score type deleted successfully.");
    } catch (err) {
      setError("Error deleting survey");
      console.error("Error deleting survey:", err);
    } finally {
      setLoading(false);
    }
  };

  return { deleteUserAnswer, loading, error, successMessage };
};

export default useDeleteUserAnswer;
