import axiosClient from './axiosClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

class WorklogService {
  constructor() {
    this.userId = null;
    this.initializeUserId();
  }

  async initializeUserId() {
    this.userId = await AsyncStorage.getItem('userId');
  }

  async checkActiveShift() {
    if (!this.userId) await this.initializeUserId();
    const response = await axiosClient.get(`/worklog/logs/${this.userId}`);
    const logs = response.data;
    return logs;
  }

  async startShift(machineId) {
    if (!this.userId) await this.initializeUserId();
    const response = await axiosClient.post('/worklog/create', { 
      userId: parseInt(this.userId), 
      machineId: parseInt(machineId)
    });
    return response.data;
  }

  async endShift(logId) {
    const response = await axiosClient.put('/worklog/update', { logId });
    return response.data;
  }
}

export default new WorklogService();      