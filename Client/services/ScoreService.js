import axiosClient from "./axiosClient";

class ScoreService {
  async getScoreTypes() {
    try {
      const response = await axiosClient.get(`/scorelog/points/types`);
      return response.data;
    } catch (error) {
      console.error("Error fetching scores:", error);
      throw error;
    }
  }

  async getScoreTypeOrderByScores() {
    try {
      const response = await axiosClient.get(
        `/scorelog/points/types?sortBy=scores&sortOrder=DESC`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching scores by scores:", error);
      throw error;
    }
  }

  async getPositiveUserScoreLogs(userId) {
    try {
      const response = await axiosClient.get(
        `/scorelog/points/${userId}/logs?scoreFilter=positive`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching scores:", error);
      throw error;
    }
  }

  async getNegativeUserScoreLogs(userId) {
    try {
      const response = await axiosClient.get(
        `/scorelog/points/${userId}/logs?scoreFilter=negative`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching scores:", error);
      throw error;
    }
  }

  async getScoreTypeOrderByName() {
    try {
      const response = await axiosClient.get(
        `/scorelog/points/types?sortBy=name&sortOrder=ASC`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching scores by name:", error);
      throw error;
    }
  }

  async assignScores(userId, scoreTypeId, detail) {
    try {
      const response = await axiosClient.post("/scorelog/points/assign", {
        userId,
        scoreTypeId,
        detail,
      });
      return response.data;
    } catch (error) {
      console.error("Error assigning scores:", error);
      throw error;
    }
  }

  async addScoreType(name, scores) {
    try {
      const response = await axiosClient.post(
        `/scorelog/points/types`,
        {
          name,
          scores,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error adding score type:", error);
      throw error;
    }
  }

  async updateScoreType(selectedScoreType, name, scores) {
    try {
      const response = await axiosClient.put(
        `/scorelog/points/types/${selectedScoreType.id}`,
        {
          name: name || selectedScoreType.name,
          scores: scores ? parseInt(scores) : selectedScoreType.scores,
        }
      );
      return response;
    } catch (error) {
      console.error("Error updating score type:", error);
      throw error;
    }
  }

  async deleteScoreType(scoreTypeId) {
    try {
      const response = await axiosClient.delete(
        `/scorelog/points/types/${scoreTypeId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error deleting score type:", error);
      throw error;
    }
  }

  async getUserScoreLogs(userId) {
    try {
      const response = await axiosClient.get(`/scorelog/points/${userId}/logs`);
      return response.data;
    } catch (error) {
      console.error("Error fetching scores:", error);
      throw error;
    }
  }
}

export default new ScoreService();
