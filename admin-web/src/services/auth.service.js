import axios from 'axios';

const API_URL = 'http://localhost:3000/user/'; // Server API URL'i

const AuthService = {
  login: async (username, password) => {
    try {
      console.log('Login request to:', API_URL + 'login', { username, password: '***' });
      const response = await axios.post(API_URL + 'login', { 
        username, 
        password 
      });
      
      console.log('Login response:', response.data);
      
      if (response.data.token) {
        // Token ve kullanıcı bilgilerini localStorage'a kaydet
        localStorage.setItem('user', JSON.stringify(response.data));
        console.log('User data saved to localStorage');
      }
      
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      if (error.response) {
        console.error('Error details:', error.response.status, error.response.data);
      }
      throw error.response?.data?.message || 'Login failed';
    }
  },

  logout: () => {
    localStorage.removeItem('user');
    sessionStorage.removeItem('user');
  },

  register: async (username, name, surname, password, role, email, factoryId, image) => {
    try {
      const response = await axios.post(API_URL + 'register', {
        username,
        name,
        surname, 
        password,
        role,
        email,
        factoryId,
        image
      });
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Registration failed';
    }
  },

  getCurrentUser: () => {
    // Önce localStorage'dan kontrol et
    const userStr = localStorage.getItem('user');
    
    // Eğer localStorage'da yoksa sessionStorage'dan kontrol et
    if (!userStr) {
      const sessionUserStr = sessionStorage.getItem('user');
      if (sessionUserStr) {
        return JSON.parse(sessionUserStr);
      }
      return null;
    }
    
    return JSON.parse(userStr);
  },

  isAuthenticated: () => {
    // Önce localStorage'dan kontrol et
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      return true;
    }
    
    // Eğer localStorage'da yoksa sessionStorage'dan kontrol et
    const sessionUser = JSON.parse(sessionStorage.getItem('user'));
    return !!sessionUser && !!sessionUser.token;
  },

  // Token'ı istek header'ına ekleyen yardımcı fonksiyon
  authHeader: () => {
    // Önce localStorage'dan kontrol et
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      return { Authorization: 'Bearer ' + user.token };
    }
    
    // Eğer localStorage'da yoksa sessionStorage'dan kontrol et
    const sessionUser = JSON.parse(sessionStorage.getItem('user'));
    if (sessionUser && sessionUser.token) {
      return { Authorization: 'Bearer ' + sessionUser.token };
    }
    
    return {};
  },

  // Token'ın geçerli olup olmadığını kontrol eden fonksiyon
  checkTokenValidity: async () => {
    try {
      const response = await axios.get(API_URL + 'isLogin', { 
        headers: AuthService.authHeader() 
      });
      return true;
    } catch (error) {
      AuthService.logout();
      return false;
    }
  }
};

export default AuthService; 