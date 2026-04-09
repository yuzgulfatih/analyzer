import axios from 'axios';

const API_URL = 'http://localhost:3000/'; // API base URL

// Axios instance oluştur
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - her istekte token kontrolü yap
api.interceptors.request.use(
  (config) => {
    console.log('━━━━━━━━━━ API REQUEST ━━━━━━━━━━');
    console.log(`${config.method.toUpperCase()} ${config.baseURL}${config.url}`);
    console.log('Headers:', JSON.stringify(config.headers));
    console.log('Data:', config.data ? JSON.stringify(config.data, null, 2) : 'No data');
    
    // Add special debugging for survey ID 90
    if (config.url.includes('surveys/90')) {
      console.log('⚠️ SPECIAL SURVEY 90 REQUEST DETECTED ⚠️');
    }
    
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
      console.log('Auth: ✓ Token added to request');
    } else {
      console.log('Auth: ✗ No token available');
    }
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    return config;
  },
  (error) => {
    console.error('❌ Request configuration error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor - 401 hatası gelirse kullanıcıyı logout yap
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('API Error:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.status, error.response.data);
    }
    
    if (error.response && error.response.status === 401) {
      // Token geçersiz veya süresi dolmuş
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API metotları
const ApiService = {
  get: async (endpoint) => {
    try {
      const response = await api.get(endpoint);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  post: async (endpoint, data) => {
    try {
      const response = await api.post(endpoint, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  put: async (endpoint, data) => {
    try {
      const response = await api.put(endpoint, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  delete: async (endpoint) => {
    try {
      const response = await api.delete(endpoint);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Standard axios instance
   */
  _axios: null,

  /**
   * Initialize the API service
   */
  init() {
    console.log('Initializing API service...');
    this._axios = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to log all requests
    this._axios.interceptors.request.use(
      (config) => {
        console.log(`API REQUEST: ${config.method.toUpperCase()} ${config.baseURL}${config.url}`, {
          headers: config.headers,
          params: config.params,
          data: config.data
        });
        return config;
      },
      (error) => {
        console.error('API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Add response interceptor to log all responses
    this._axios.interceptors.response.use(
      (response) => {
        console.log(`API RESPONSE: ${response.config.method.toUpperCase()} ${response.config.url}`, {
          status: response.status,
          statusText: response.statusText,
          data: response.data
        });
        return response;
      },
      (error) => {
        console.error('API Response Error:', error.response || error);
        return Promise.reject(error);
      }
    );
  },
};

export default ApiService; 