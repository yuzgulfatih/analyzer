import ApiService from './api.service';
import AuthService from './auth.service';

// Import API_URL to use in logging
const API_URL = 'http://localhost:3000/';

/**
 * Survey Service - Handles all operations related to surveys
 */
const SurveyService = {
  /**
   * Get all surveys
   * @returns {Promise} - Promise resolving to surveys data
   */
  getAllSurveys: async () => {
    try {
      const currentUser = AuthService.getCurrentUser();
      const factoryId = currentUser?.factoryId;
      
      if (!factoryId) {
        throw new Error('Factory ID not available in user profile');
      }
      
      console.log(`Fetching surveys for factory ID: ${factoryId}`);
      const response = await ApiService.get(`surveys`);
      
      return response.data;
    } catch (error) {
      console.error('Error fetching surveys:', error);
      throw error.response?.data?.message || 'Failed to fetch surveys';
    }
  },

  /**
   * Get all surveys with answer information
   * @returns {Promise} - Promise resolving to all surveys with responder info
   */
  getSurveysWithAnswers: async () => {
    try {
      const currentUser = AuthService.getCurrentUser();
      const factoryId = currentUser?.factoryId;
      
      if (!factoryId) {
        throw new Error('Factory ID not available in user profile');
      }
      
      console.log(`Fetching all surveys for factory ID: ${factoryId}`);
      
      // Just get all surveys without responder information for efficiency
      const surveys = await SurveyService.getAllSurveys();
      
      // Return surveys without responder count calculation
      const surveysWithBasicInfo = surveys.map(survey => ({
        ...survey,
        responderCount: null, // Don't calculate this on initial load
        hasResponders: null, // Don't calculate this on initial load
        updatedAt: survey.createDate // If there's no updatedAt field, use createDate
      }));
      
      return surveysWithBasicInfo;
    } catch (error) {
      console.error('Error fetching surveys with answers:', error);
      throw error.response?.data?.message || 'Failed to fetch surveys with answers';
    }
  },
  
  /**
   * Get responders for a specific survey
   * @param {string} surveyId - The ID of the survey to get responders for
   * @returns {Promise} - Promise resolving to responders data
   */
  getSurveyResponders: async (surveyId) => {
    try {
      if (!surveyId) {
        throw new Error('Survey ID is required');
      }
      
      console.log(`Fetching responders for survey with ID: ${surveyId}`);
      const result = await ApiService.get(`surveys/${surveyId}/responders`);
      
      // ApiService.get already returns response.data, so no need to access .data again
      console.log('Raw result from ApiService.get:', result);
      console.log('Result type:', typeof result);
      console.log('Is result an array:', Array.isArray(result));
      console.log(`Received ${Array.isArray(result) ? result.length : 0} responders`);
      
      return result;
    } catch (error) {
      console.error('Error fetching survey responders:', error);
      throw error.response?.data?.message || 'Failed to fetch survey responders';
    }
  },
  
  /**
   * Get a user's answers to a specific survey
   * @param {string} surveyId - The ID of the survey
   * @param {string} userId - The ID of the user
   * @returns {Promise} - Promise resolving to user's answers
   */
  getUserSurveyAnswers: async (surveyId, userId) => {
    try {
      if (!surveyId) {
        throw new Error('Survey ID is required');
      }
      
      if (!userId) {
        throw new Error('User ID is required');
      }
      
      console.log(`Fetching answers for survey ID: ${surveyId} and user ID: ${userId}`);
      const result = await ApiService.get(`surveys/${surveyId}/users/${userId}/answers`);
      
      // ApiService.get already returns response.data, so no need to access .data again
      console.log('Raw result from getUserSurveyAnswers:', result);
      console.log('Result type:', typeof result);
      console.log('Is result an array:', Array.isArray(result));
      
      return result;
    } catch (error) {
      console.error('Error fetching user survey answers:', error);
      throw error.response?.data?.message || 'Failed to fetch user survey answers';
    }
  },

  /**
   * Get all answers for a specific question in a survey (optimized)
   * @param {string} surveyId - The ID of the survey
   * @param {string} questionId - The ID of the question
   * @returns {Promise} - Promise resolving to question answers
   */
  getQuestionAnswers: async (surveyId, questionId) => {
    try {
      if (!surveyId) {
        throw new Error('Survey ID is required');
      }
      
      if (!questionId) {
        throw new Error('Question ID is required');
      }
      
      console.log(`🔄 Fetching answers for survey ${surveyId}, question ${questionId}`);
      const response = await ApiService.get(`surveys/${surveyId}/questions/${questionId}/answers`);
      
      // Handle wrapped response format: { success: true, data: [...] }
      let result;
      if (response && response.data && Array.isArray(response.data)) {
        result = response.data;
      } else if (Array.isArray(response)) {
        result = response;
      } else {
        console.error('Unexpected response format:', response);
        result = [];
      }
      
      console.log(`✅ Retrieved ${result.length} answers successfully`);
      
      return result;
    } catch (error) {
      console.error('Error fetching question answers:', error);
      throw error.response?.data?.message || 'Failed to fetch question answers';
    }
  },

  /**
   * Get survey by ID
   * @param {string} surveyId - The ID of the survey to retrieve
   * @returns {Promise} - Promise resolving to survey data
   */
  getSurveyById: async (surveyId) => {
    try {
      if (!surveyId) {
        throw new Error('Survey ID is required');
      }
      
      console.log(`Fetching survey with ID: ${surveyId}`);
      
      const response = await ApiService.get(`surveys/${surveyId}`);
      return response;
    } catch (error) {
      console.error('Error fetching survey by ID:', error);
      throw error.response?.data?.message || 'Failed to fetch survey details';
    }
  },

  /**
   * Create a new survey
   * @param {Object} surveyData - The survey data
   * @returns {Promise} - Promise resolving to created survey
   */
  createSurvey: async (surveyData) => {
    try {
      const currentUser = AuthService.getCurrentUser();
      const factoryId = currentUser?.factoryId;
      const email = currentUser?.email || 'admin@example.com';
      
      if (!factoryId) {
        throw new Error('Factory ID not available in user profile');
      }
      
      const data = {
        title: surveyData.title,
        factoryId: factoryId,
        email: email
      };
      
      console.log('Creating new survey:', data);
      return await ApiService.post('surveys', data);
    } catch (error) {
      console.error('Error creating survey:', error);
      throw error.response?.data?.message || 'Failed to create survey';
    }
  },

  /**
   * Update an existing survey
   * @param {string} surveyId - The ID of the survey to update
   * @param {Object} surveyData - The updated survey data
   * @returns {Promise} - Promise resolving to updated survey
   */
  updateSurvey: async (surveyId, surveyData) => {
    try {
      if (!surveyId) {
        throw new Error('Survey ID is required for update');
      }
      
      console.log(`Updating survey with ID: ${surveyId}`, surveyData);
      return await ApiService.put(`surveys/${surveyId}`, surveyData);
    } catch (error) {
      console.error('Error updating survey:', error);
      throw error.response?.data?.message || 'Failed to update survey';
    }
  },

  /**
   * Delete a survey
   * @param {string} surveyId - The ID of the survey to delete
   * @returns {Promise} - Promise resolving to deletion status
   */
  deleteSurvey: async (surveyId) => {
    try {
      if (!surveyId) {
        throw new Error('Survey ID is required for deletion');
      }
      
      console.log(`Deleting survey with ID: ${surveyId}`);
      return await ApiService.delete(`surveys/${surveyId}`);
    } catch (error) {
      console.error('Error deleting survey:', error);
      throw error.response?.data?.message || 'Failed to delete survey';
    }
  },

  /**
   * Add a question to a survey
   * @param {string} surveyId - The ID of the survey
   * @param {Object} questionData - The question data
   * @returns {Promise} - Promise resolving to the added question
   */
  addQuestionToSurvey: async (surveyId, questionData) => {
    try {
      if (!surveyId) {
        throw new Error('Survey ID is required');
      }
      
      console.log(`Adding question to survey ID: ${surveyId}`, questionData);
      
      // Make sure options are formatted properly for the API
      let apiData = { ...questionData };
      
      // API expects options as strings in certain cases
      if ((apiData.type === 'multiple_choice' || apiData.type === 'dropdown') && Array.isArray(apiData.options)) {
        // Ensure options are strings
        apiData.options = apiData.options.map(opt => 
          typeof opt === 'string' ? opt : (opt.optionText || String(opt))
        );
      }
      
      // Dropdown ve multiple_choice tiplerinde, defaultAnswer'ı "0" olarak ayarla (eğer yoksa)
      if (apiData.type === 'dropdown' || apiData.type === 'multiple_choice') {
        console.log(`${apiData.type} type detected, setting defaultAnswer to "0" if not exists`);
        apiData.defaultAnswer = apiData.defaultAnswer || "0";
      } else if (apiData.type === 'rating') {
        // Rating tipi için değer 1-10 arası olsun, default 5 olsun
        console.log(`Rating type detected, setting defaultAnswer to "5" if not exists (scale 1-10)`);
        apiData.defaultAnswer = apiData.defaultAnswer || "5";
      } else if (apiData.type === 'numeric') {
        // Numeric tipi için varsayılan değer sadece boş ise "0" olarak ayarla
        console.log(`Numeric type detected, setting defaultAnswer to "0" if not exists`);
        apiData.defaultAnswer = apiData.defaultAnswer || "0";
      }
      
      // Make the API call
      const response = await ApiService.post(`surveys/addQuestionToSurvey/${surveyId}`, apiData);
      
      // Process the response to ensure it has properly formatted options
      const questionResponse = response;
      
      // If it's a multiple choice or dropdown question but options are missing or empty in the response,
      // add the options from our request to the response
      if (
        (questionData.type === 'multiple_choice' || questionData.type === 'dropdown') && 
        questionData.options && 
        questionData.options.length > 0 && 
        (!questionResponse.options || !questionResponse.options.length)
      ) {
        console.log('Adding options to response as they were missing');
        questionResponse.options = questionData.options.map(opt => ({
          optionText: typeof opt === 'string' ? opt : (opt.optionText || String(opt)),
          // Generate a temporary ID since the server didn't provide one
          id: `temp_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
        }));
      }
      
      console.log('Processed question response:', questionResponse);
      return questionResponse;
    } catch (error) {
      console.error('Error adding question to survey:', error);
      throw error.response?.data?.message || 'Failed to add question';
    }
  },
  
  /**
   * Add multiple questions to a survey
   * @param {string} surveyId - The ID of the survey
   * @param {Array} questions - Array of question objects
   * @returns {Promise} - Promise resolving to updated survey
   */
  addMultipleQuestionsToSurvey: async (surveyId, questions) => {
    try {
      console.log(`Adding multiple questions to survey ID: ${surveyId}`, questions);
      
      if (!surveyId) {
        throw new Error('Survey ID is required');
      }
      
      // Dropdown ve multiple_choice tipi sorular için defaultAnswer'ı "0" olarak ayarla (eğer yoksa)
      const processedQuestions = questions.map(question => {
        const processedQuestion = { ...question };
        
        // Dropdown ve multiple_choice tiplerinde, defaultAnswer'ı "0" olarak ayarla (eğer yoksa)
        if (processedQuestion.type === 'dropdown' || processedQuestion.type === 'multiple_choice') {
          console.log(`${processedQuestion.type} type detected in multiple questions, setting defaultAnswer to "0" if not exists`);
          processedQuestion.defaultAnswer = processedQuestion.defaultAnswer || "0";
        } else if (processedQuestion.type === 'rating') {
          // Rating tipi için değer 1-10 arası olsun, default 5 olsun
          console.log(`Rating type detected in multiple questions, setting defaultAnswer to "5" if not exists (scale 1-10)`);
          processedQuestion.defaultAnswer = processedQuestion.defaultAnswer || "5";
        } else if (processedQuestion.type === 'numeric') {
          // Numeric tipi için varsayılan değer sadece boş ise "0" olarak ayarla
          console.log(`Numeric type detected in multiple questions, setting defaultAnswer to "0" if not exists`);
          processedQuestion.defaultAnswer = processedQuestion.defaultAnswer || "0";
        }
        
        return processedQuestion;
      });
      
      const response = await ApiService.post(`surveys/addMultipleQuestionToSurvey/${surveyId}`, { questions: processedQuestions });
      console.log('Multiple questions added successfully:', response);
      return response;
    } catch (error) {
      console.error('Error adding multiple questions to survey:', error);
      throw error.response?.data?.message || 'Failed to add questions';
    }
  },
  
  /**
   * Delete a question from a survey
   * @param {string} questionId - The ID of the question to delete
   * @returns {Promise} - Promise resolving to deletion status
   */
  deleteQuestion: async (questionId) => {
    try {
      if (!questionId) {
        throw new Error('Question ID is required for deletion');
      }
      
      console.log(`Deleting question with ID: ${questionId}`);
      return await ApiService.delete(`surveys/question/${questionId}`);
    } catch (error) {
      console.error('Error deleting question:', error);
      throw error.response?.data?.message || 'Failed to delete question';
    }
  },
  
  /**
   * Delete an option from a question
   * @param {string} optionId - The ID of the option to delete
   * @returns {Promise} - Promise resolving to deletion status
   */
  deleteOption: async (optionId) => {
    try {
      console.log(`Deleting option with ID: ${optionId}`);
      
      if (!optionId) {
        throw new Error('Option ID is required for deletion');
      }
      
      const response = await ApiService.delete(`surveys/option/${optionId}`);
      console.log('Option deleted successfully:', response);
      return response;
    } catch (error) {
      console.error('Error deleting option:', error);
      throw error.response?.data?.message || 'Failed to delete option';
    }
  },

  /**
   * Update a question and its options
   * @param {string} questionId - The ID of the question to update
   * @param {Object} questionData - The question data including options
   * @returns {Promise} - Promise resolving to updated question
   */
  updateQuestion: async (questionId, questionData) => {
    try {
      console.log(`Updating question with ID: ${questionId}`, questionData);
      
      if (!questionId) {
        throw new Error('Question ID is required for update');
      }
      
      if (!questionData.questionText || questionData.questionText.trim() === '') {
        throw new Error('Question text cannot be empty');
      }
      
      if ((questionData.type === 'multiple_choice' || questionData.type === 'dropdown') && 
          (!questionData.options || questionData.options.length < 2)) {
        throw new Error('Multiple choice and dropdown questions must have at least 2 options');
      }
      
      // Parent-child formatı var mı kontrol et
      const hasParentChildOptions = questionData.options && 
        questionData.options.some(opt => 
          typeof opt === 'object' && opt.children && Array.isArray(opt.children)
        );
      
      console.log('Has parent-child options:', hasParentChildOptions);
      
      if (hasParentChildOptions) {
        // Parent-child formatı varsa updateOptionHierarchy kullan
        console.log('Using updateOptionHierarchy for parent-child options');
        return await SurveyService.updateQuestionWithHierarchy(questionId, questionData);
      } else {
        // Normal format için mevcut kodu kullan
        console.log('Using normal updateQuestion for simple options');
        return await SurveyService.updateQuestionSimple(questionId, questionData);
      }
    } catch (error) {
      console.error('Error updating question:', error);
      throw error.response?.data?.message || 'Failed to update question';
    }
  },

  /**
   * Update question with parent-child hierarchy
   * @param {string} questionId - The ID of the question to update
   * @param {Object} questionData - The question data including hierarchical options
   * @returns {Promise} - Promise resolving to updated question
   */
  updateQuestionWithHierarchy: async (questionId, questionData) => {
    try {
      console.log('Updating question with hierarchy:', questionId, questionData);
      
      // 1. Önce question field'larını güncelle (options hariç)
      const questionFields = { ...questionData };
      delete questionFields.options;
      
      if (Object.keys(questionFields).length > 0) {
        console.log('Updating question fields:', questionFields);
        await ApiService.put(`surveys/questions/${questionId}`, questionFields);
      }
      
      // 2. Sonra option hierarchy'yi güncelle
      if (questionData.options && questionData.options.length > 0) {
        console.log('Updating option hierarchy:', questionData.options);
        const hierarchyData = questionData.options.map(opt => {
          if (typeof opt === 'string') {
            return { optionText: opt };
          } else if (opt.children) {
            return {
              optionText: opt.optionText,
              children: opt.children
            };
          } else {
            return { optionText: opt.optionText || opt };
          }
        });
        
        console.log('Hierarchy data being sent:', JSON.stringify(hierarchyData, null, 2));
        const updatedQuestion = await ApiService.put(`surveys/questions/${questionId}/option-hierarchy`, { hierarchy: hierarchyData });
        console.log('Updated question with hierarchy:', updatedQuestion);
        return updatedQuestion;
      } else {
        // Options yoksa sadece question field'larını güncelleyip döndür
        console.log('No options to update, returning question fields only');
        // Question field'ları zaten 1. adımda güncellendi, basit bir response döndür
        return { 
          ...questionData, 
          id: questionId,
          options: [] 
        };
      }
    } catch (error) {
      console.error('Error updating question with hierarchy:', error);
      throw error.response?.data?.message || 'Failed to update question with hierarchy';
    }
  },

  /**
   * Update question with simple options (no hierarchy)
   * @param {string} questionId - The ID of the question to update
   * @param {Object} questionData - The question data including simple options
   * @returns {Promise} - Promise resolving to updated question
   */
  updateQuestionSimple: async (questionId, questionData) => {
    try {
      console.log('Updating question with simple options:', questionId, questionData);
      
      // API'ye gönderilecek veriyi hazırla
      const apiData = { ...questionData };
      
      // Dropdown ve multiple_choice tiplerinde, defaultAnswer'ı "0" olarak ayarla (eğer yoksa)
      if (apiData.type === 'dropdown' || apiData.type === 'multiple_choice') {
        console.log(`${apiData.type} type detected, setting defaultAnswer to "0" if not exists`);
        apiData.defaultAnswer = apiData.defaultAnswer || "0";
      } else if (apiData.type === 'rating') {
        // Rating tipi için değer 1-10 arası olsun, default 5 olsun
        console.log(`Rating type detected, setting defaultAnswer to "5" if not exists (scale 1-10)`);
        apiData.defaultAnswer = apiData.defaultAnswer || "5";
      } else if (apiData.type === 'numeric') {
        // Numeric tipi için varsayılan değer sadece boş ise "0" olarak ayarla
        console.log(`Numeric type detected, setting defaultAnswer to "0" if not exists`);
        apiData.defaultAnswer = apiData.defaultAnswer || "0";
      }
      
      // Seçenekleri sırf string listesi olarak gönder
      // Eğer karmaşık objeler varsa, sadece optionText değerlerini çıkartalım
      if (apiData.options && Array.isArray(apiData.options)) {
        apiData.options = apiData.options.map(opt => 
          typeof opt === 'string' ? opt : (opt.optionText || opt.toString())
        );
      }
      
      // Debug log to check endpoint
      const endpoint = `surveys/questions/${questionId}`;
      console.log('Using endpoint:', endpoint);
      console.log('Full URL will be:', `${API_URL}${endpoint}`);
      console.log('Question data being sent:', JSON.stringify(apiData, null, 2));
      
      const response = await ApiService.put(endpoint, apiData);
      console.log('Question updated successfully, response:', response);
      return response;
    } catch (error) {
      console.error('Error updating simple question:', error);
      throw error.response?.data?.message || 'Failed to update simple question';
    }
  },

  /**
   * Update the title of a survey
   * @param {string} surveyId - The ID of the survey to update
   * @param {string} title - The new title for the survey
   * @returns {Promise} - Promise resolving to updated survey
   */
  updateSurveyTitle: async (surveyId, title) => {
    try {
      console.log(`Updating title of survey with ID: ${surveyId} to "${title}"`);
      
      if (!surveyId) {
        throw new Error('Survey ID is required for update');
      }
      
      if (!title || title.trim() === '') {
        throw new Error('Survey title cannot be empty');
      }
      
      // Debug log to check full URL
      const endpoint = `surveys/${surveyId}/title`;
      console.log('Using endpoint:', endpoint);
      console.log('Full URL will be:', `${API_URL}${endpoint}`);
      
      // Doğru API endpoint'i surveys/:id/title şeklinde olmalı 
      const response = await ApiService.put(endpoint, { title });
      console.log('Survey title updated successfully:', response);
      return response;
    } catch (error) {
      console.error('Error updating survey title:', error);
      throw error.response?.data?.message || 'Failed to update survey title';
    }
  }
};

export default SurveyService; 