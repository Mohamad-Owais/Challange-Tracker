import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Challenge API calls
export const challengeService = {
  // Get all challenges
  getAllChallenges: async () => {
    const response = await api.get('/challenges');
    return response.data;
  },

  // Get single challenge
  getChallenge: async (id) => {
    const response = await api.get(`/challenges/${id}`);
    return response.data;
  },

  // Create challenge
  createChallenge: async (challengeData) => {
    const response = await api.post('/challenges', challengeData);
    return response.data;
  },

  // Check in to challenge
  checkIn: async (id, formData) => {
    const response = await api.patch(`/challenges/${id}/checkin`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // Complete challenge
  completeChallenge: async (id) => {
    const response = await api.patch(`/challenges/${id}/complete`);
    return response.data;
  },

  // Delete challenge
  deleteChallenge: async (id) => {
    const response = await api.delete(`/challenges/${id}`);
    return response.data;
  },

  // Get dashboard stats
  getDashboardStats: async () => {
    const response = await api.get('/challenges/stats/dashboard');
    return response.data;
  }
};

export default api;
