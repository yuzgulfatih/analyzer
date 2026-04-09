import ApiService from './api.service';
import AuthService from './auth.service';

const MachineService = {
  // Fabrikaya ait tüm makineleri getir
  getAllMachinesByFactory: async () => {
    try {
      // Giriş yapmış olan kullanıcının factoryId'sini al
      const currentUser = AuthService.getCurrentUser();
      const factoryId = currentUser?.factoryId;
      
      if (!factoryId) {
        throw new Error('Factory ID not available in user profile');
      }
      
      console.log(`Fetching machines for factory ID: ${factoryId}`);
      
      // Server route: GET /machine/machines - gets machines by factory ID from token
      const response = await ApiService.get(`machine/machines`);
      console.log('Machines fetched successfully:', response);
      return response;
    } catch (error) {
      console.error('Error fetching machines by factory:', error);
      throw error.response?.data?.message || 'Failed to fetch machines';
    }
  },
  
  // Belirli bir makineyi ID'ye göre getir
  getMachineById: async (machineId) => {
    try {
      const response = await ApiService.get(`machine/machines/${machineId}`);
      return response;
    } catch (error) {
      console.error('Error fetching machine by ID:', error);
      throw error.response?.data?.message || 'Failed to fetch machine details';
    }
  },
  
  // Yeni makine oluştur
  createMachine: async (machineData) => {
    try {
      // FactoryId'yi mevcut kullanıcıdan al
      const currentUser = AuthService.getCurrentUser();
      const factoryId = currentUser?.factoryId;
      
      if (!factoryId) {
        throw new Error('Factory ID not available in user profile');
      }
      
      // Eksik factoryId ekle
      if (!machineData.factoryId) {
        machineData.factoryId = factoryId;
      }
      
      console.log('Creating new machine:', machineData);
      
      const response = await ApiService.post('machine/machines', machineData);
      console.log('Machine created successfully:', response);
      return response;
    } catch (error) {
      console.error('Error creating machine:', error);
      throw error.response?.data?.message || 'Failed to create machine';
    }
  },
  
  // Mevcut makineyi güncelle
  updateMachine: async (machineId, machineData) => {
    try {
      console.log(`Updating machine with ID: ${machineId}`, machineData);
      
      if (!machineId) {
        throw new Error('Machine ID is required for update');
      }
      
      // Boş olmaması gereken alanları kontrol et
      if (!machineData.name) {
        throw new Error('Machine name cannot be empty');
      }
      
      const response = await ApiService.put(`machine/machines/${machineId}`, machineData);
      console.log('Machine updated successfully:', response);
      return response;
    } catch (error) {
      console.error('Error updating machine:', error);
      throw error.response?.data?.message || 'Failed to update machine';
    }
  },
  
  // Makineyi sil
  deleteMachine: async (machineId) => {
    try {
      console.log(`Deleting machine with ID: ${machineId}`);
      
      if (!machineId) {
        throw new Error('Machine ID is required for deletion');
      }
      
      const response = await ApiService.delete(`machine/machines/${machineId}`);
      console.log('Machine deleted successfully:', response);
      return response;
    } catch (error) {
      console.error('Error deleting machine:', error);
      throw error.response?.data?.message || 'Failed to delete machine';
    }
  }
};

export default MachineService; 