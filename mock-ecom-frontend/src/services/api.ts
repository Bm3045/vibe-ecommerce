import axios from 'axios';
import { Product, Cart, Receipt, ApiResponse, CheckoutForm } from '../types';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 Making ${config.method?.toUpperCase()} request to: ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`✅ Received response from: ${response.config.url}`, response.data);
    return response;
  },
  (error) => {
    console.error('❌ Response error:', error.response?.data || error.message);
    
    if (error.response?.status === 404) {
      error.message = 'Resource not found';
    } else if (error.response?.status === 500) {
      error.message = 'Server error occurred';
    } else if (error.code === 'ECONNABORTED') {
      error.message = 'Request timeout - please try again';
    } else if (!error.response) {
      error.message = 'Network error - please check your connection';
    }
    
    return Promise.reject(error);
  }
);

// Generate or retrieve session ID
const getSessionId = (): string => {
  let sessionId = localStorage.getItem('sessionId');
  if (!sessionId) {
    sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('sessionId', sessionId);
  }
  return sessionId;
};

// API methods
export const productAPI = {
  getProducts: async (): Promise<Product[]> => {
    const response = await api.get<ApiResponse<Product[]>>('/products');
    return response.data.data;
  },

  getProduct: async (id: string): Promise<Product> => {
    const response = await api.get<ApiResponse<Product>>(`/products/${id}`);
    return response.data.data;
  },
};

export const cartAPI = {
  getCart: async (): Promise<Cart> => {
    const response = await api.get<ApiResponse<Cart>>('/cart', {
      headers: { 'session-id': getSessionId() }
    });
    return response.data.data;
  },

  addToCart: async (productId: string, quantity: number = 1): Promise<Cart> => {
    const response = await api.post<ApiResponse<Cart>>('/cart', 
      { productId, quantity },
      { headers: { 'session-id': getSessionId() } }
    );
    return response.data.data;
  },

  removeFromCart: async (productId: string): Promise<Cart> => {
    const response = await api.delete<ApiResponse<Cart>>(`/cart/${productId}`, {
      headers: { 'session-id': getSessionId() }
    });
    return response.data.data;
  },

  updateCartItem: async (productId: string, quantity: number): Promise<Cart> => {
    const response = await api.put<ApiResponse<Cart>>(`/cart/${productId}`, 
      { quantity },
      { headers: { 'session-id': getSessionId() } }
    );
    return response.data.data;
  },

  clearCart: async (): Promise<Cart> => {
    const response = await api.delete<ApiResponse<Cart>>('/cart', {
      headers: { 'session-id': getSessionId() }
    });
    return response.data.data;
  },

  checkout: async (checkoutData: CheckoutForm): Promise<Receipt> => {
    const response = await api.post<ApiResponse<Receipt>>('/cart/checkout', 
      checkoutData,
      { headers: { 'session-id': getSessionId() } }
    );
    return response.data.data;
  },
};

export const healthAPI = {
  checkHealth: async (): Promise<{ status: string; message: string; timestamp: string }> => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;