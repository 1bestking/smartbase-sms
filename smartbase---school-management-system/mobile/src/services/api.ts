import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://192.168.15.213:5000/api'; // Your computer's IP address

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await AsyncStorage.getItem('refreshToken');
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken
        });

        const { accessToken } = response.data.data;
        await AsyncStorage.setItem('accessToken', accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Logout user if refresh fails
        await AsyncStorage.clear();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  register: (data: any) =>
    api.post('/auth/register', data),

  logout: () =>
    api.post('/auth/logout'),

  getCurrentUser: () =>
    api.get('/auth/me'),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/auth/change-password', { currentPassword, newPassword })
};

// Student endpoints
export const studentAPI = {
  getAttendance: (studentId: string) =>
    api.get(`/students/${studentId}/attendance`),

  getGrades: (studentId: string) =>
    api.get(`/students/${studentId}/grades`),

  getSchedule: (studentId: string) =>
    api.get(`/students/${studentId}/schedule`)
};

// Parent endpoints
export const parentAPI = {
  getChildren: () =>
    api.get('/parent/children'),

  getChildAttendance: (studentId: string) =>
    api.get(`/parent/children/${studentId}/attendance`),

  getChildGrades: (studentId: string) =>
    api.get(`/parent/children/${studentId}/grades`),

  updateNotificationPreferences: (preferences: any) =>
    api.put('/parent/notification-preferences', preferences)
};

// Teacher endpoints
export const teacherAPI = {
  getClasses: () =>
    api.get('/teacher/classes'),

  markAttendance: (classId: string, attendanceData: any) =>
    api.post(`/teacher/classes/${classId}/attendance`, attendanceData),

  submitGrades: (classId: string, gradesData: any) =>
    api.post(`/teacher/classes/${classId}/grades`, gradesData),

  getStudents: (classId: string) =>
    api.get(`/teacher/classes/${classId}/students`)
};

// Notifications endpoints
export const notificationAPI = {
  getNotifications: (limit?: number) =>
    api.get('/notifications', { params: { limit } }),

  markAsRead: (notificationId: string) =>
    api.put(`/notifications/${notificationId}/read`),

  updateFCMToken: (token: string) =>
    api.post('/notifications/fcm-token', { token })
};

export default api;
