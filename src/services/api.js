import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const apiService = {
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
};

export default apiService;