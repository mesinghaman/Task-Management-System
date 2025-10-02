import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error);

    // Handle different error scenarios
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;

      switch (status) {
        case 401:
          // Unauthorized - clear local storage and redirect to login
          localStorage.removeItem('token');
          localStorage.removeItem('role');
          localStorage.removeItem('userId');
          localStorage.removeItem('username');
          localStorage.removeItem('email');
          
          // Only redirect if not already on login page
          if (window.location.pathname !== '/') {
            window.location.href = '/';
          }
          break;

        case 403:
          console.error('Access denied:', data.message);
          break;

        case 404:
          console.error('Resource not found:', data.message);
          break;

        case 500:
          console.error('Server error:', data.message);
          break;

        default:
          console.error('HTTP error:', status, data.message);
      }

      // Return a formatted error
      return Promise.reject({
        message: data.message || 'An error occurred',
        status: status,
        data: data
      });
    } else if (error.request) {
      // Network error
      console.error('Network error:', error.request);
      return Promise.reject({
        message: 'Network error. Please check your connection.',
        status: 0,
        data: null
      });
    } else {
      // Something else happened
      console.error('Error:', error.message);
      return Promise.reject({
        message: error.message || 'An unexpected error occurred',
        status: 0,
        data: null
      });
    }
  }
);

// Authentication API methods
export const authAPI = {
  // Register new user
  register: async (userData) => {
    try {
      const response = await api.post('/api/auth/register', userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Login user
  login: async (credentials) => {
    try {
      const response = await api.post('/api/auth/login', credentials);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get current user profile
  getProfile: async () => {
    try {
      const response = await api.get('/api/auth/me');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update password
  updatePassword: async (passwordData) => {
    try {
      const response = await api.put('/api/auth/updatepassword', passwordData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

// Task API methods
export const taskAPI = {
  // Get all tasks (role-based filtering)
  getAllTasks: async () => {
    try {
      const response = await api.get('/api/tasks');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get single task by title
  getTaskByTitle: async (title) => {
    try {
      const response = await api.get(`/api/tasks/${encodeURIComponent(title)}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get tasks by employee (Manager only)
  getTasksByEmployee: async (employeeId) => {
    try {
      const response = await api.get(`/api/tasks/employee/${employeeId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new task
  createTask: async (taskData) => {
    try {
      const response = await api.post('/api/tasks/add', taskData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update existing task
  updateTask: async (taskData) => {
    try {
      const response = await api.put('/api/tasks/update', taskData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete task
  deleteTask: async (title) => {
    try {
      const response = await api.delete('/api/tasks/deletion', {
        data: { title }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Assign task to employee (Manager only)
  assignTask: async (taskTitle, assignedTo) => {
    try {
      const response = await api.put('/api/tasks/assign', {
        taskTitle,
        assignedTo
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

// User management API methods (Manager only)
export const userAPI = {
  // Get all users
  getAllUsers: async () => {
    try {
      const response = await api.get('/api/users');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get all employees
  getAllEmployees: async () => {
    try {
      const response = await api.get('/api/users/employees');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get user by ID
  getUserById: async (userId) => {
    try {
      const response = await api.get(`/api/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new user (Manager only)
  createUser: async (userData) => {
    try {
      const response = await api.post('/api/users/create', userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update user status (Manager only)
  updateUserStatus: async (userId, isActive) => {
    try {
      const response = await api.put(`/api/users/${userId}/status`, { isActive });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

// Utility functions
export const apiUtils = {
  // Check if user is authenticated
  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    return !!(token && role);
  },

  // Get current user role
  getCurrentUserRole: () => {
    return localStorage.getItem('role');
  },

  // Get current user ID
  getCurrentUserId: () => {
    return localStorage.getItem('userId');
  },

  // Get current user info
  getCurrentUserInfo: () => {
    return {
      id: localStorage.getItem('userId'),
      username: localStorage.getItem('username'),
      email: localStorage.getItem('email'),
      role: localStorage.getItem('role')
    };
  },

  // Clear user data from localStorage
  clearUserData: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
    localStorage.removeItem('email');
  },

  // Store user data in localStorage
  storeUserData: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('role', user.role);
    localStorage.setItem('userId', user.id);
    localStorage.setItem('username', user.username);
    localStorage.setItem('email', user.email);
  }
};

// Default export
export default api;
