import apiClient from "./axiosClient";

async function getSurveys() {
  try {
    const response = await apiClient.get("/surveys");
    return response.data.data;
  } catch (error) {
    throw new Error("Error fetching surveys: " + error.message);
  }
}

async function getSurveyById(id, getConstants = false) {
  try {
    const response = await apiClient.get(`/surveys/${id}?getConstants=${getConstants}`);
    return response.data;
  } catch (error) {
    throw new Error("Error fetching survey by ID: " + error.message);
  }
}

async function createSurvey(title, email) {
  try {
    const response = await apiClient.post("/surveys", {
      title,
      email
    });
    return response.data;
  } catch (error) {
    throw new Error("Error creating survey: " + error.message);
  }
}

async function addQuestionToSurvey(surveyId, questionData) {
  try {
    const { questionText, type, defaultAnswer, options } = questionData;
    const response = await apiClient.post(`/surveys/${surveyId}/questions`, {
      questionText,
      type,
      defaultAnswer,
      options
    });
    return response.data;
  } catch (error) {
    throw new Error("Error adding question to survey: " + error.message);
  }
}

async function addMultipleQuestionsToSurvey(surveyId, questions) {
  try {
    const response = await apiClient.post(`/surveys/addMultipleQuestionToSurvey/${surveyId}`, {
      questions
    });
    return response.data;
  } catch (error) {
    throw new Error("Error adding multiple questions to survey: " + error.message);
  }
}

async function addOptionToQuestion(questionId, optionText) {
  try {
    const response = await apiClient.post(`/questions/${questionId}/options`, {
      optionText
    });
    return response.data;
  } catch (error) {
    throw new Error("Error adding option to question: " + error.message);
  }
}

async function deleteSurvey(surveyId){
  try {
    const response = await apiClient.delete(`/surveys/${surveyId}`);
    return response;
  } catch (error) {
    throw new Error("Error Deleting Survey: " + error.message);
  }
}

async function getResponders(surveyId){
  try {
    const response = await apiClient.get(`/surveys/${surveyId}/responders`)
    return response;
  } catch (error) {
    throw new Error("Error Get Responders: " + error.message);
  }
}

async function getAnswers(surveyId, userId) {
  try {
    const response = await apiClient.get(`/surveys/${surveyId}/users/${userId}/answers`)
    return response;
  } catch (error) {
    throw new Error("Error Get answers: " + error.message);
  }
}

async function deleteUserAnswer(questionId, userId){
  try {
    const response = await apiClient.delete(`/surveys/question/${questionId}/users/${userId}/answer`);
    return response;
  } catch (error) {
    throw new Error("Error Deleting Survey: " + error.message);
  }
}

async function deleteUserAllAnswer(surveyId, userId){
  try {
    const response = await apiClient.delete(`/surveys/${surveyId}/users/${userId}/answers`);
    return response;
  } catch (error) {
    throw new Error("Error Deleting Survey: " + error.message);
  }
}

async function updateSurveyTitle(surveyId, title) {
  try {
    const response = await apiClient.put(`/surveys/${surveyId}/title`, {
      title
    });
    return response.data;
  } catch (error) {
    throw new Error("Error updating survey title: " + error.message);
  }
}

async function updateSurveyQuestion(questionId, questionData) {
  try {
    const { questionText, type, defaultAnswer, options, optionsWithIds } = questionData;
    
    // API'ye gönderilecek veri - ID'leri de içeriyor
    const requestData = {
      questionText,
      type,
      defaultAnswer,
      options // Basic uyumluluk için string array'i
    };
    
    // Eğer options ile birlikte ID'ler de gönderilmek isteniyorsa
    if (optionsWithIds && Array.isArray(optionsWithIds)) {
      requestData.optionsWithIds = optionsWithIds;
    }
    
    console.log(`API endpoint: /surveys/questions/${questionId}`);
    console.log("Gönderilen veri:", JSON.stringify(requestData, null, 2));
    
    const response = await apiClient.put(`/surveys/questions/${questionId}`, requestData);
    return response.data;
  } catch (error) {
    console.error("API hata detayı:", error.response ? error.response.data : "Yanıt yok");
    throw new Error("Error updating survey question: " + error.message);
  }
}

const SurveyService = {
  deleteSurvey,
  getSurveys,
  getSurveyById,
  createSurvey,
  addQuestionToSurvey,
  addMultipleQuestionsToSurvey,
  addOptionToQuestion,
  getResponders,
  getAnswers,
  deleteUserAnswer,
  deleteUserAllAnswer,
  updateSurveyTitle,
  updateSurveyQuestion
};

export default SurveyService;
