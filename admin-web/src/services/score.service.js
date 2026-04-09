import ApiService from './api.service';

const ScoreService = {
  getScoreTypes: async (factoryId) => {
    return ApiService.get(`scorelog/points/types`);
  },
  addScoreType: async (factoryId, name, scores) => {
    return ApiService.post(`scorelog/points/types`, { name, scores: parseInt(scores) });
  },
  updateScoreType: async (selectedScoreType, name, scores) => {
    return ApiService.put(`scorelog/points/types/${selectedScoreType.id}`, {
      name: name || selectedScoreType.name,
      scores: scores ? parseInt(scores) : selectedScoreType.scores,
    });
  },
  deleteScoreType: async (scoreTypeId) => {
    return ApiService.delete(`scorelog/points/types/${scoreTypeId}`);
  },
  assignScore: async (userId, scoreTypeId, detail) => {
    return ApiService.post('scorelog/points/assign', {
      userId,
      scoreTypeId: parseInt(scoreTypeId, 10),
      detail
    });
  },
  getUserScoreLogs: async (userId) => {
    return ApiService.get(`scorelog/points/${userId}/logs`);
  },
};

export default ScoreService; 