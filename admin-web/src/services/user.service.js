import ApiService from './api.service';
import AuthService from './auth.service';

const UserService = {
  getAllUsersByFactory: async (role) => {
    try {
      // Giriş yapmış olan kullanıcının factoryId'sini al
      const currentUser = AuthService.getCurrentUser();
      const factoryId = currentUser?.factoryId;
      
      if (!factoryId) {
        throw new Error('Factory ID not available in user profile');
      }
      
      console.log(`Fetching users for factory ID: ${factoryId} with role: ${role || 'all'}`);
      
      // Server route: GET /user/users - gets users by factory ID from token
      const response = await ApiService.get(`user/users`);
      
      // Filter by role on the client side if a specific role is requested
      if (role) {
        return response.filter(user => user.role === role);
      }
      
      return response;
    } catch (error) {
      console.error('Error fetching users by factory:', error);
      throw error;
    }
  },
  
  getUserById: async (userId) => {
    try {
      return await ApiService.get(`user/${userId}`);
    } catch (error) {
      console.error('Error fetching user by ID:', error);
      throw error;
    }
  },
  
  register: async (username, name, surname, password, role, email, factoryId, image) => {
    try {
      // AuthService.register metodunu kullanıyoruz
      const response = await ApiService.post('user/register', {
        username,
        name,
        surname, 
        password,
        role,
        email,
        factoryId,
        image
      });
      return response;
    } catch (error) {
      console.error('Error registering user:', error);
      throw error.response?.data?.message || 'Registration failed';
    }
  },
  
  updateUser: async (userId, userData) => {
    try {
      console.log(`Updating user with ID: ${userId}`, userData);
      
      // Boş olmaması gereken alanları kontrol et
      if (!userData.username || !userData.name || !userData.surname || !userData.email || !userData.role) {
        throw new Error('Required fields cannot be empty');
      }
      
      const response = await ApiService.put(`user/updateUser/${userId}`, userData);
      console.log('User updated successfully:', response);
      return response;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error.response?.data?.message || 'Failed to update user';
    }
  },
  
  deleteUser: async (userId) => {
    try {
      console.log(`Deleting user with ID: ${userId}`);
      
      if (!userId) {
        throw new Error('User ID is required for deletion');
      }
      
      // API Request'i izleme
      console.log(`Sending DELETE request to: user/deleteUser/${userId}`);
      
      const response = await ApiService.delete(`user/deleteUser/${userId}`);
      console.log('User deleted successfully:', response);
      
      if (!response.success) {
        throw new Error(response.message || 'Server responded but deletion failed');
      }
      
      return response;
    } catch (error) {
      console.error('Error deleting user:', error);
      
      // HTTP hatası ayrıntılarını logla
      if (error.response) {
        console.error(`Server responded with status: ${error.response.status}`);
        console.error('Response data:', error.response.data);
        
        // Spesifik hata durumlarını yönet
        if (error.response.status === 404) {
          throw new Error('User not found. It may have been already deleted.');
        } else if (error.response.status === 403) {
          throw new Error('You do not have permission to delete this user.');
        } else if (error.response.status === 401) {
          throw new Error('Authentication error. Please log in again.');
        }
      }
      
      throw error.response?.data?.message || error.message || 'Failed to delete user';
    }
  }
};

export default UserService; 