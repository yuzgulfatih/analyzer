import { useState } from "react";
import { Alert } from "react-native";
import SurveyService from "../services/SurveyService";

export default function useUpdateSurveyQuestion() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateSurveyQuestion = async (questionId, questionData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await SurveyService.updateSurveyQuestion(questionId, questionData);
      console.log("API yanıtı:", response);
      Alert.alert("Başarılı", "Soru başarıyla güncellendi");
      setLoading(false);
      return { success: true, data: response };
    } catch (err) {
      console.error("useUpdateSurveyQuestion hata:", err);
      setError(err.message);
      Alert.alert("Hata", "Soru güncellenirken hata oluştu");
      setLoading(false);
      return { success: false, error: err };
    }
  };

  return { updateSurveyQuestion, loading, error };
} 