import axios from "axios";

// 1. Token'ı bellekte tutmak için global değişken ve setter fonksiyonu
let authToken = null;
export const setAuthToken = (token) => {
  authToken = token;
  console.log("Auth token set:", token ? "Token exists" : "No token");
};

// 2. Axios instance oluşturuluyor
const apiClient = axios.create({
  baseURL: "http://192.168.1.6:3000", // Doğru IP adresi
  timeout: 10000, // 10 saniye timeout (arttırdım)
  headers: {
    "Content-Type": "application/json",
  },
});

// 3. İstek interceptor'u: Her istekte bellekteki token'ı header'a ekler
apiClient.interceptors.request.use(
  (config) => {
    console.log("Request interceptor - URL:", config.url);
    console.log("Request interceptor - Method:", config.method);
    console.log("Request interceptor - Data:", config.data);
    console.log("Request interceptor - Headers:", config.headers);
    
    if (authToken) {
      config.headers.Authorization = `Bearer ${authToken}`;
      console.log("Authorization header added");
    } else {
      console.log("No auth token available");
    }
    
    return config;
  },
  (error) => {
    console.error("Request interceptor error:", error);
    return Promise.reject(error);
  }
);

// 4. Yanıt interceptor'u (hata yönetimi için)
apiClient.interceptors.response.use(
  (response) => {
    console.log("Response interceptor - Status:", response.status);
    console.log("Response interceptor - Data:", response.data);
    return response;
  },
  (error) => {
    console.error("Response interceptor error:");
    console.error("Error status:", error.response?.status);
    console.error("Error data:", error.response?.data);
    console.error("Error message:", error.message);
    console.error("Error config:", error.config);
    return Promise.reject(error);
  }
);

export default apiClient;
