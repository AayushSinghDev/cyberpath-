import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

// Attach JWT token automatically
api.interceptors.request.use(config => {
  const token = localStorage.getItem('cp_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cp_token');
      localStorage.removeItem('cp_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// Chapters
export const chaptersAPI = {
  getAll: () => api.get('/chapters'),
  getOne: (id) => api.get(`/chapters/${id}`),
};

// Progress
export const progressAPI = {
  submitMCQ: (data) => api.post('/progress/mcq', data),
  markExercise: (data) => api.post('/progress/exercise', data),
  getSummary: () => api.get('/progress/summary'),
};

// Notes
export const notesAPI = {
  getAll: (params) => api.get('/notes', { params }),
  create: (data) => api.post('/notes', data),
  update: (id, data) => api.put(`/notes/${id}`, data),
  delete: (id) => api.delete(`/notes/${id}`),
  getPractice: () => api.get('/notes/practice'),
  createPractice: (data) => api.post('/notes/practice', data),
  updatePractice: (id, data) => api.put(`/notes/practice/${id}`, data),
  deletePractice: (id) => api.delete(`/notes/practice/${id}`),
};

// Labs
export const labsAPI = {
  submit: (data) => api.post('/labs/submit', data),
  getProgress: (labId) => api.get(`/labs/progress/${labId}`),
};

// Leaderboard
export const leaderboardAPI = {
  get: () => api.get('/leaderboard'),
};

export default api;
