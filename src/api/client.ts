import { DailyRecord, Settings, MonthlyStats, WeightStats } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const token = localStorage.getItem('token');
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers as Record<string, string>,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new ApiError(response.status, error.error || 'Request failed');
  }

  return response.json() as Promise<T>;
}

// Auth API
export const authApi = {
  register: (username: string, password: string, nickname?: string) =>
    fetchApi<{ user: any; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, nickname }),
    }),

  login: (username: string, password: string) =>
    fetchApi<{ user: any; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  getMe: () =>
    fetchApi<{ user: any }>('/auth/me', {
      method: 'GET',
    }),

  refreshToken: () =>
    fetchApi<{ token: string }>('/auth/refresh', {
      method: 'POST',
    }),
};

// Records API
export const recordsApi = {
  getAll: (params?: { startDate?: string; endDate?: string; limit?: number; offset?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.offset) queryParams.append('offset', params.offset.toString());
    
    return fetchApi<{ records: DailyRecord[] }>(`/records?${queryParams.toString()}`);
  },

  getByDate: (date: string) =>
    fetchApi<{ record: DailyRecord }>(`/records/${date}`),

  saveSteps: (date: string, steps: number) =>
    fetchApi<{ record: DailyRecord }>('/records/steps', {
      method: 'POST',
      body: JSON.stringify({ date, steps }),
    }),

  saveWeight: (date: string, weight: number) =>
    fetchApi<{ record: DailyRecord }>('/records/weight', {
      method: 'POST',
      body: JSON.stringify({ date, weight }),
    }),

  saveRecord: (date: string, data: { steps?: number; weight?: number }) =>
    fetchApi<{ record: DailyRecord }>('/records', {
      method: 'POST',
      body: JSON.stringify({ date, ...data }),
    }),

  getMonthlyStats: (month?: string) =>
    fetchApi<{ stats: MonthlyStats }>(`/records/stats/monthly?month=${month || ''}`),

  getWeightStats: (days?: number) =>
    fetchApi<{ stats: WeightStats }>(`/records/stats/weight?days=${days || 30}`),
};

// Settings API
export const settingsApi = {
  get: () =>
    fetchApi<{ settings: Settings }>('/settings'),

  update: (settings: Partial<Settings>) =>
    fetchApi<{ settings: Settings; message: string }>('/settings', {
      method: 'PATCH',
      body: JSON.stringify(settings),
    }),
};

// Auth token management
export const tokenManager = {
  getToken: () => localStorage.getItem('token'),
  setToken: (token: string) => localStorage.setItem('token', token),
  removeToken: () => localStorage.removeItem('token'),
  isLoggedIn: () => !!localStorage.getItem('token'),
};

export { ApiError };
