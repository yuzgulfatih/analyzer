import apiClient from "./axiosClient";

export const AnalysisService = {
  // Comprehensive Analysis
  async getComprehensiveAnalysis() {
    try {
      const response = await apiClient.get("/analysis/comprehensive");
      return response.data;
    } catch (error) {
      console.error("Comprehensive analysis error:", error);
      throw error;
    }
  },

  // Production Analysis
  async getDetailedProduction() {
    try {
      const response = await apiClient.get("/analysis/detailed");
      return response.data;
    } catch (error) {
      console.error("Detailed production error:", error);
      throw error;
    }
  },

  // Defect Analysis
  async getComprehensiveDefectAnalysis() {
    try {
      const response = await apiClient.get("/analysis/defects/comprehensive");
      return response.data;
    } catch (error) {
      console.error("Comprehensive defect analysis error:", error);
      throw error;
    }
  },

  async getDefectsByReason() {
    try {
      const response = await apiClient.get("/analysis/defects/reason");
      return response.data;
    } catch (error) {
      console.error("Defects by reason error:", error);
      throw error;
    }
  },

  async getDefectsByUser() {
    try {
      const response = await apiClient.get("/analysis/defects/user");
      return response.data;
    } catch (error) {
      console.error("Defects by user error:", error);
      throw error;
    }
  },

  async getDetailedDefects(defectReasonId, userId) {
    try {
      const params = {};
      if (defectReasonId) params.defectReasonId = defectReasonId;
      if (userId) params.userId = userId;
      
      const response = await apiClient.get("/analysis/defects/detailed", { params });
      return response.data;
    } catch (error) {
      console.error("Detailed defects error:", error);
      throw error;
    }
  },

  // Waste Analysis
  async getComprehensiveWasteAnalysis() {
    try {
      const response = await apiClient.get("/analysis/waste/comprehensive");
      return response.data;
    } catch (error) {
      console.error("Comprehensive waste analysis error:", error);
      throw error;
    }
  },

  async getWasteByCustomer() {
    try {
      const response = await apiClient.get("/analysis/waste/by-customer");
      return response.data;
    } catch (error) {
      console.error("Waste by customer error:", error);
      throw error;
    }
  },

  async getWasteByProduct() {
    try {
      const response = await apiClient.get("/analysis/waste/by-product");
      return response.data;
    } catch (error) {
      console.error("Waste by product error:", error);
      throw error;
    }
  },

  async getWasteByReason() {
    try {
      const response = await apiClient.get("/analysis/waste/by-reason");
      return response.data;
    } catch (error) {
      console.error("Waste by reason error:", error);
      throw error;
    }
  },

  async getWasteByUser() {
    try {
      const response = await apiClient.get("/analysis/waste/by-user");
      return response.data;
    } catch (error) {
      console.error("Waste by user error:", error);
      throw error;
    }
  },

  async getDetailedWastes() {
    try {
      const response = await apiClient.get("/analysis/waste/detailed");
      return response.data;
    } catch (error) {
      console.error("Detailed wastes error:", error);
      throw error;
    }
  },

  async getCustomerProductBreakdown(customerId) {
    try {
      const response = await apiClient.get(`/analysis/waste/customer/${customerId}/products`);
      return response.data;
    } catch (error) {
      console.error("Customer product breakdown error:", error);
      throw error;
    }
  },
}; 