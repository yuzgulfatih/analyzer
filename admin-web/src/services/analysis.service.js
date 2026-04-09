import axios from 'axios';

const API_URL = 'http://localhost:3000/analysis';

// Axios instance with authentication
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle unauthorized responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

class AnalysisService {
  // PRODUCTION ANALYSIS
  async getComprehensiveAnalysis(startDate = null, endDate = null) {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get('/comprehensive', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching comprehensive analysis:', error);
      throw error;
    }
  }

  async getDetailedProduction(workOrderNumber = null, productionDataId = null, startDate = null, endDate = null) {
    try {
      const params = {};
      if (workOrderNumber) params.workOrderNumber = workOrderNumber;
      if (productionDataId) params.productionDataId = productionDataId;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get('/detailed', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching detailed production:', error);
      throw error;
    }
  }

  // DEFECT ANALYSIS
  async getDefectsByReason(startDate = null, endDate = null) {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get('/defects/reason', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching defects by reason:', error);
      throw error;
    }
  }

  async getDefectsByUser(startDate = null, endDate = null) {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get('/defects/user', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching defects by user:', error);
      throw error;
    }
  }

  async getComprehensiveDefectAnalysis(startDate = null, endDate = null) {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get('/defects/comprehensive', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching comprehensive defect analysis:', error);
      throw error;
    }
  }

  async getDetailedDefects(defectReasonId = null, userId = null, startDate = null, endDate = null) {
    try {
      const params = {};
      if (defectReasonId) params.defectReasonId = defectReasonId;
      if (userId) params.userId = userId;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get('/defects/detailed', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching detailed defects:', error);
      throw error;
    }
  }

  // WASTE ANALYSIS
  async getWasteByCustomer(startDate = null, endDate = null) {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get('/waste/customer', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching waste by customer:', error);
      throw error;
    }
  }

  async getWasteByProduct(startDate = null, endDate = null) {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get('/waste/product', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching waste by product:', error);
      throw error;
    }
  }

  async getWasteByReason(startDate = null, endDate = null) {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get('/waste/reason', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching waste by reason:', error);
      throw error;
    }
  }

  async getWasteByUser(startDate = null, endDate = null) {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get('/waste/user', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching waste by user:', error);
      throw error;
    }
  }

  async getComprehensiveWasteAnalysis(startDate = null, endDate = null) {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get('/waste/comprehensive', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching comprehensive waste analysis:', error);
      throw error;
    }
  }

  async getDetailedWastes(customerNameId = null, productCodeId = null, wasteReasonId = null, userId = null, startDate = null, endDate = null) {
    try {
      const params = {};
      if (customerNameId) params.customerNameId = customerNameId;
      if (productCodeId) params.productCodeId = productCodeId;
      if (wasteReasonId) params.wasteReasonId = wasteReasonId;
      if (userId) params.userId = userId;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get('/waste/detailed', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching detailed wastes:', error);
      throw error;
    }
  }

  async getCustomerProductBreakdown(customerNameId, startDate = null, endDate = null) {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get(`/waste/customer/${customerNameId}/products`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching customer product breakdown:', error);
      throw error;
    }
  }

  // UTILITY METHODS FOR DASHBOARD
  async getDashboardData(startDate = null, endDate = null) {
    try {
      const [productionData, defectData, wasteData] = await Promise.all([
        this.getComprehensiveAnalysis(startDate, endDate),
        this.getComprehensiveDefectAnalysis(startDate, endDate),
        this.getComprehensiveWasteAnalysis(startDate, endDate)
      ]);

      return {
        production: productionData,
        defects: defectData,
        waste: wasteData
      };
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      throw error;
    }
  }

  // EXPORT METHODS
  async exportWasteData(startDate = null, endDate = null, selectedColumns = []) {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (selectedColumns.length > 0) params.columns = selectedColumns.join(',');

      // Use full URL for export endpoint
      const user = JSON.parse(localStorage.getItem('user'));
      const token = user && user.token ? user.token : '';
      
      console.log('Export params:', params);
      
      const response = await axios.get('http://localhost:3000/export/waste', { 
        params,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        responseType: 'blob' // Important for file download
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // Generate filename with current date
      const today = new Date().toISOString().split('T')[0];
      link.setAttribute('download', `Waste_Raw_Data_${today}.xlsx`);
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
      
      return { success: true };
    } catch (error) {
      console.error('Error exporting waste data:', error);
      throw error;
    }
  }

  async exportProductionData(startDate = null, endDate = null, selectedColumns = []) {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (selectedColumns.length > 0) params.columns = selectedColumns.join(',');

      // Use full URL for export endpoint
      const user = JSON.parse(localStorage.getItem('user'));
      const token = user && user.token ? user.token : '';
      
      console.log('Export production params:', params);
      
      const response = await axios.get('http://localhost:3000/export/production', { 
        params,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        responseType: 'blob' // Important for file download
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // Generate filename with current date
      const today = new Date().toISOString().split('T')[0];
      link.setAttribute('download', `Production_Raw_Data_${today}.xlsx`);
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
      
      return { success: true };
    } catch (error) {
      console.error('Error exporting production data:', error);
      throw error;
    }
  }

  async exportDefectData(startDate = null, endDate = null, selectedColumns = []) {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (selectedColumns.length > 0) params.columns = selectedColumns.join(',');

      // Use full URL for export endpoint
      const user = JSON.parse(localStorage.getItem('user'));
      const token = user && user.token ? user.token : '';
      
      console.log('Export defect params:', params);
      
      const response = await axios.get('http://localhost:3000/export/defects', { 
        params,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        responseType: 'blob' // Important for file download
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // Generate filename with current date
      const today = new Date().toISOString().split('T')[0];
      link.setAttribute('download', `Defect_Raw_Data_${today}.xlsx`);
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
      
      return { success: true };
    } catch (error) {
      console.error('Error exporting defect data:', error);
      throw error;
    }
  }
}

export default new AnalysisService(); 