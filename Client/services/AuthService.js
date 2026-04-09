import apiClient, { setAuthToken } from "./axiosClient";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const LoginApp = async ({ username, password }) => {
  console.log("username, password", username, password);
  
  try {
    console.log("Making request to:", apiClient.defaults.baseURL + "/user/login");
    console.log("Request payload:", { username, password });
    
    const response = await apiClient.post("/user/login", {
      username: username,
      password: password,
    });
    
    console.log("Response received:", response.status, response.data);
    const data = response.data;
    
    // 1. Token'ı AsyncStorage'a kaydet
    if (data.token) {
      await AsyncStorage.setItem("userToken", data.token);
      // 2. Token'ı belleğe al (axios interceptor için)
      setAuthToken(data.token);
      console.log("Token saved successfully");
    }
    
    return data;
  } catch (error) {
    console.error("Login error details:");
    console.error("Error message:", error.message);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);
    console.error("Error headers:", error.response?.headers);
    console.error("Request URL:", error.config?.url);
    console.error("Request method:", error.config?.method);
    console.error("Request data:", error.config?.data);
    
    throw error;
  }
};

