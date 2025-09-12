import axios from 'axios';

const API_URL = 'http://localhost:8050'; // Force port 8050
console.log('API_URL is set to:', API_URL);

const apiService = {
  testConnection: async () => {
    try {
      console.log('Testing connection to:', `${API_URL}/api/health`);
      const response = await axios.get(`${API_URL}/api/health`);
      console.log('Health check response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  },

  getAlerts: async () => {
    try {
      const response = await axios.get(`${API_URL}/alerts`);
      return response.data;
    } catch (error) {
      console.error('Error fetching alerts:', error);
      throw error;
    }
  },

  ingestEvent: async (eventData) => {
    try {
      const response = await axios.post(`${API_URL}/ingest`, eventData);
      return response.data;
    } catch (error) {
      console.error('Error ingesting event:', error);
      throw error;
    }
  }
  ,
  analyzeCsv: async (file) => {
    try {
      console.log('API_URL:', API_URL);
      console.log('File:', file);

      const form = new FormData();
      form.append('file', file);

      console.log('Sending request to:', `${API_URL}/api/analyze`);

      const response = await axios.post(`${API_URL}/api/analyze`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000 // 30 second timeout
      });

      console.log('Response received:', response);
      return response.data; // { summary, results }
    } catch (error) {
      console.error('Error analyzing CSV:', error);
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        response: error.response?.data,
        status: error.response?.status
      });
      if (error.response && error.response.data && error.response.data.error) {
        throw new Error(error.response.data.error);
      }
      throw error;
    }
  },

  getDashboardData: async () => {
    try {
      console.log('Fetching dashboard data from:', `${API_URL}/api/dashboard`);
      const response = await axios.get(`${API_URL}/api/dashboard`);
      console.log('Dashboard data response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Dashboard data fetch failed:', error);
      throw error;
    }
  }
};

export default apiService;







