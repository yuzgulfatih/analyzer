import axiosClient from './axiosClient';

class MachineService {
  async getMachinesByFactoryId() {
    try {
      const response = await axiosClient.get(`/machine/machines`);
      return response.data;
    } catch (error) {
      console.error('Error fetching machines:', error);
      throw error;
    }
  };

  async createMachines(factoryId, name, speed) {
    try {
      const response = await axiosClient.post(`/machine/machines`, {factoryId,name,speed});
      return response.data;
    } catch (error) {
      console.error('Error fetching machines:', error);
      throw error;
    }
  }

  async updateMachine(factoryId, name, speed) {
    try {
      const response = await axiosClient.put(`/machine/machines/${factoryId}`, {name, speed});
      return response.data;
    } catch (error) {
      console.error('Error fetching machines:', error);
      throw error;
    }
  }

  async deleteMachine(factoryId) {
    try {
      console.log("DELETE", factoryId)
      const response = await axiosClient.delete(`/machine/machines/${factoryId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching machines:', error);
      throw error;
    }
  }
}

export default new MachineService(); 