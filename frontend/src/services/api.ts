const BASE_URL = '/api/v1';

// --- Mock Data Management ---
const getMockItems = (key: string, initial: any[]) => {
  const stored = localStorage.getItem(`mock_${key}`);
  if (!stored) {
    localStorage.setItem(`mock_${key}`, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(stored);
};

const setMockItems = (key: string, items: any[]) => {
  localStorage.setItem(`mock_${key}`, JSON.stringify(items));
};

const initialProducts = [
  { id: '1', name: 'MacBook Pro 16"', sku: 'MBP-16-M3', price: 2499, stock: 15, status: 'In Stock' },
  { id: '2', name: 'Sony WH-1000XM5', sku: 'SONY-XM5', price: 349, stock: 42, status: 'In Stock' },
  { id: '3', name: 'Magic Mouse', sku: 'APPLE-MM', price: 79, stock: 5, status: 'Low Stock' },
];

const initialCategories = [
  { id: '1', name: 'Electronics', count: 12 },
  { id: '2', name: 'Accessories', count: 45 },
  { id: '3', name: 'Audio', count: 8 },
];

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: any;
}

const api = {
  async fetch<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };

    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, { 
        ...options, 
        headers,
        credentials: 'include'
      });
      
      const contentType = response.headers.get('content-type');
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        throw new Error(`Server returned non-JSON response: ${text.slice(0, 50)}...`);
      }

      if (!response.ok) {
        throw new Error(data?.message || `Request failed with status ${response.status}`);
      }

      return data;
    } catch (error) {
      console.warn(`[API Mock Fallback] Request to ${endpoint} failed. Using local storage mock.`);
      throw error; // Let specific methods handle the fallback
    }
  },

  products: {
    list: async () => {
      try { return await api.fetch<any[]>('/products'); }
      catch { return { success: true, data: getMockItems('products', initialProducts) }; }
    },
    create: async (data: any) => {
      try { return await api.fetch<any>('/products', { method: 'POST', body: JSON.stringify(data) }); }
      catch {
        const items = getMockItems('products', initialProducts);
        const newItem = { ...data, id: Date.now().toString(), status: data.stock > 0 ? 'In Stock' : 'Out of Stock' };
        setMockItems('products', [newItem, ...items]);
        return { success: true, data: newItem };
      }
    },
    update: async (id: string, data: any) => {
      try { return await api.fetch<any>(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
      catch {
        const items = getMockItems('products', initialProducts);
        const updated = items.map((i: any) => i.id === id ? { ...i, ...data } : i);
        setMockItems('products', updated);
        return { success: true, data: { ...data, id } };
      }
    },
    delete: async (id: string) => {
      try { return await api.fetch<any>(`/products/${id}`, { method: 'DELETE' }); }
      catch {
        const items = getMockItems('products', initialProducts);
        setMockItems('products', items.filter((i: any) => i.id !== id));
        return { success: true, data: { id } };
      }
    }
  },

  categories: {
    list: async () => {
      try { return await api.fetch<any[]>('/categories'); }
      catch { return { success: true, data: getMockItems('categories', initialCategories) }; }
    },
    create: async (data: any) => {
      try { return await api.fetch<any>('/categories', { method: 'POST', body: JSON.stringify(data) }); }
      catch {
        const items = getMockItems('categories', initialCategories);
        const newItem = { ...data, id: Date.now().toString(), count: 0 };
        setMockItems('categories', [...items, newItem]);
        return { success: true, data: newItem };
      }
    }
  },

  auth: {
    login: (credentials: any) => api.fetch<any>('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    logout: () => api.fetch<any>('/auth/logout', { method: 'POST' }),
    refresh: () => api.fetch<any>('/auth/refresh', { method: 'POST' }),
  },

  stats: {
    get: async () => {
      try { return await api.fetch<any>('/stats'); }
      catch {
        const products = getMockItems('products', initialProducts);
        return {
          success: true,
          data: {
            totalRevenue: 128430,
            activeProducts: products.length,
            totalCategories: getMockItems('categories', initialCategories).length,
            registeredUsers: 14
          }
        };
      }
    }
  }
};

export default api;
