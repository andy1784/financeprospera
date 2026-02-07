// apiUtils.js - Utility functions for API interactions

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('token');
    this.refreshTokenPromise = null;
  }

  // Set up default headers
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: this.getHeaders(),
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      // Handle 401 Unauthorized (token expired)
      if (response.status === 401) {
        // Attempt to refresh token if possible
        // For now, redirect to login
        localStorage.removeItem('token');
        window.location.href = '/login';
        return;
      }

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  }

  // Authentication methods
  async register(username, password) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async login(username, password) {
    const response = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    if (response.success && response.token) {
      this.token = response.token;
      localStorage.setItem('token', response.token);
    }

    return response;
  }

  logout() {
    this.token = null;
    localStorage.removeItem('token');
  }

  // Kimi API methods
  async chatWithKimi(message, model = 'moonshot-v1-8k') {
    return this.request('/api/kimi/chat', {
      method: 'POST',
      body: JSON.stringify({ message, model }),
    });
  }

  // Analyze finances with Kimi
  async analyzeFinances(transactions, investments, goals) {
    return this.request('/api/kimi/analyze-finances', {
      method: 'POST',
      body: JSON.stringify({ transactions, investments, goals }),
    });
  }

  // Get financial tips from Kimi
  async getFinancialTips() {
    return this.request('/api/kimi/financial-tips', {
      method: 'GET',
    });
  }

  // Get dashboard data
  async getDashboardData() {
    return this.request('/api/finance/dashboard-data', {
      method: 'GET',
    });
  }

  // Sync dashboard data
  async syncDashboardData(data) {
    return this.request('/api/finance/sync-data', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Get financial insights
  async getFinancialInsights() {
    return this.request('/api/finance/insights', {
      method: 'GET',
    });
  }

  // Health check
  async healthCheck() {
    return this.request('/api/health');
  }
}

// Create a singleton instance
const apiClient = new ApiClient();
export default apiClient;