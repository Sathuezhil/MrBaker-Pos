import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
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
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => {
    // Use MongoDB API for login
    console.log('Login credentials:', credentials);
    console.log('Using MongoDB API for login');
    
    // API expects 'identifier' instead of 'username'
    return axios.post('https://api.mr-bakers.com/api/login', {
      identifier: credentials.username,
      password: credentials.password
    }, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });
  },
  getCurrentUser: () => api.get('/auth/me'),
  changePassword: (data) => api.post('/auth/change-password', data),
  logout: () => api.post('/auth/logout'),
};

// Products API
export const productsAPI = {
  getProducts: (params = {}) => {
    // Get user's branch_id from localStorage
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const branchId = user?.branch_id || user?.branchId || params.branch_id;
    
    console.log('Fetching products from MongoDB API');
    console.log('Branch ID:', branchId);
    
    // Use branch-specific endpoint if branch_id available
    if (branchId) {
      return axios.get(`https://api.mr-bakers.com/api/foods/${branchId}`, { params });
    } else {
      // Fallback to all products
      return axios.get('https://api.mr-bakers.com/api/products', { params });
    }
  },
  getProduct: (id) => axios.get(`https://api.mr-bakers.com/api/products/${id}`),
  createProduct: (data) => axios.post('https://api.mr-bakers.com/api/products', data),
  updateProduct: (id, data) => axios.put(`https://api.mr-bakers.com/api/products/${id}`, data),
  deleteProduct: (id) => axios.delete(`https://api.mr-bakers.com/api/products/${id}`),
  updateStock: (id, data) => axios.patch(`https://api.mr-bakers.com/api/products/${id}/stock`, data),
};

// Upload API
export const uploadAPI = {
  uploadImage: (formData) => api.post('/upload/image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  deleteImage: (filename) => api.delete(`/upload/image/${filename}`),
};

// Sales API
export const salesAPI = {
  getSales: (params = {}) => api.get('/sales', { params }),
  getSale: (id) => api.get(`/sales/${id}`),
  createSale: (data) => api.post('/sales', data),
  getSalesSummary: (period = 'today') => api.get('/sales/dashboard/summary', { params: { period } }),
  refundSale: (id, data) => api.post(`/sales/${id}/refund`, data),
};

// Orders API - using external API
export const ordersAPI = {
  getOrders: (params = {}) => {
    return axios.get('https://api.mr-bakers.com/api/orders', {
      params,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });
  },
  getOrder: (id) => {
    return axios.get(`https://api.mr-bakers.com/api/orders/${id}`, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });
  },
  createOrder: (data) => {
    return axios.post('https://api.mr-bakers.com/api/orders', data, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });
  },
  updateOrder: (id, data) => {
    return axios.put(`https://api.mr-bakers.com/api/orders/${id}`, data, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });
  },
  deleteOrder: (id) => {
    return axios.delete(`https://api.mr-bakers.com/api/orders/${id}`, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });
  },
};

// Categories API
export const categoriesAPI = {
  getCategories: () => api.get('/categories'),
  getCategory: (id) => api.get(`/categories/${id}`),
  createCategory: (data) => api.post('/categories', data),
  updateCategory: (id, data) => api.put(`/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
};

// Customers API
export const customersAPI = {
  getCustomers: (params = {}) => api.get('/customers', { params }),
  getCustomer: (id) => api.get(`/customers/${id}`),
  createCustomer: (data) => api.post('/customers', data),
  updateCustomer: (id, data) => api.put(`/customers/${id}`, data),
  deleteCustomer: (id) => api.delete(`/customers/${id}`),
  searchCustomers: (query) => api.get('/customers/search/quick', { params: { q: query } }),
};

// Users API
export const usersAPI = {
  getUsers: (params = {}) => api.get('/users', { params }),
  getUser: (id) => api.get(`/users/${id}`),
  createUser: (data) => api.post('/users', data),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  updateUserPassword: (id, data) => api.put(`/users/${id}/password`, data),
  toggleUserStatus: (id) => api.patch(`/users/${id}/toggle-status`),
  deleteUser: (id) => api.delete(`/users/${id}`),
};


// Health check
export const healthCheck = () => api.get('/health');

export default api;
