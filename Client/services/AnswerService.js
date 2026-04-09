import apiClient from "./axiosClient";

class AnswerService {
  async getAnswerByUserId(userId, factoryId) {
    const response = await apiClient.get(`answers/factory/${factoryId}/user/${userId}`);
    return response.data;
  }

  async getAnswerByQuestionId(questionId, factoryId) {
    const response = await apiClient.get(`answers/factory/${factoryId}/question/${questionId}`);
    return response.data;
  }

  async getUserProductionCount(userId, questionId, type, factoryId) {
    const response = await apiClient.post(`answers/factory/${factoryId}/user/production`, {
      userId,
      questionId,
      type
    });
    return response.data;
  }

  async getMachineProductionCount(machineId, type, factoryId) {
    const response = await apiClient.post(`answers/factory/${factoryId}/machine/production`, {
      machineId,
      type
    });
    return response.data;
  }
}

export default new AnswerService();
