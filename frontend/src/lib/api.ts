const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3002/api';

// Force cache invalidation
const API_BASE_FIXED = 'http://localhost:3002/api';

// Add cache-busting to ensure fresh requests
const CACHE_BUSTER = Date.now();

// Debug: Log what API URL is being used
console.log('🔗 API_BASE:', API_BASE);
console.log('🔗 API_BASE_FIXED:', API_BASE_FIXED);
console.log('🔗 VITE_API_URL from env:', import.meta.env.VITE_API_URL);

class ApiClient {
  private token: string | null = localStorage.getItem('token');

  setToken(token: string | null) {
    console.log('🔑 Setting token:', token ? 'Token set' : 'Token cleared');
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }
  

  get headers() {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    return headers;
  }

  async request<T>(endpoint: string, options: RequestInit = {}, responseType?: 'json' | 'blob'): Promise<T> {
    const url = `${API_BASE_FIXED}${endpoint}`;
    console.log('🚀 Request URL:', url); // Debug log
    console.log('🔑 Token present:', !!this.token); // Debug auth
    console.log('🔑 Request method:', options.method || 'GET'); // Debug method
    const config: RequestInit = {
      ...options,
      headers: { ...this.headers, ...options.headers }
    };

    const response = await fetch(url, config);
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    if (responseType === 'blob') {
      return response.blob() as any;
    }

    return response.json();
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async put<T>(endpoint: string, data: any): Promise<T> {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async patch<T>(endpoint: string, data: any): Promise<T> {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request(endpoint, {
      method: 'DELETE'
    });
  }

  async get<T>(endpoint: string, options?: { params?: Record<string, any>; responseType?: 'json' | 'blob' }): Promise<T> {
    const query = options?.params ? new URLSearchParams(options.params).toString() : '';
    const url = query ? `${endpoint}?${query}` : endpoint;
    return this.request(url, {}, options?.responseType);
  }
}

export const api = new ApiClient();
export default api;
