import AsyncStorage from "@react-native-async-storage/async-storage";
import apiClient from "./axiosClient";
import SurveyService from "./SurveyService";

// Yeni kullanıcı ekle
export const createBBA = async (formData, title) => {
  try {
    const email = await AsyncStorage.getItem("email");
    const factoryId = await AsyncStorage.getItem("factoryId");

    // Create the survey first
    const survey = await SurveyService.createSurvey(title, parseInt(factoryId), email);

    if (survey && survey.id) {
      // Add all questions to the survey
      const result = await SurveyService.addMultipleQuestionsToSurvey(survey.id, formData);
      return result;
    }
    
    throw new Error("Failed to create survey");
  } catch (error) {
    console.error("Error creating survey:", error);
    throw error;
  }
};

export const answerSurvey = async (answerData) => {
  try {
    const surveyResponse = await apiClient.post(`/answers/submit`, answerData);
    return surveyResponse.status === 201;
  } catch (error) {
    console.error("Error submitting survey answers:", error);
    return false;
  }
};
