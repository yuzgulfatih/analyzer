import { useState } from "react";
import { Alert } from "react-native";
import SurveyService from "../services/SurveyService";

export default function useUpdateSurveyTitle() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateSurveyTitle = async (surveyId, title) => {
    setLoading(true);
    setError(null);
    try {
      await SurveyService.updateSurveyTitle(surveyId, title);
      Alert.alert("Başarılı", "Anket başlığı başarıyla güncellendi");
      setLoading(false);
      return true;
    } catch (err) {
      setError(err.message);
      Alert.alert("Hata", "Anket başlığı güncellenirken hata oluştu");
      setLoading(false);
      return false;
    }
  };

  return { updateSurveyTitle, loading, error };
} 