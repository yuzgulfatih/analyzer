import axiosClient from "./axiosClient";

class FactoryService {
  async getMachinesByFactoryId() {
    try {
      const response = await axiosClient.get(`/machine/machines`);
      return response.data;
    } catch (error) {
      console.error("Error fetching machines:", error);
      throw error;
    }
  }
}

export default new FactoryService();
