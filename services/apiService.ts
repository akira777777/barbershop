import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Создаём axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Автоматически добавляем токен к запросам (если есть)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Обработка ошибок
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - удаляем токен
      localStorage.removeItem('adminToken');
    }
    return Promise.reject(error);
  }
);

// ============================================
// PUBLIC ENDPOINTS
// ============================================

export const apiService = {
  // Получить все услуги
  getServices: async () => {
    const response = await api.get('/services');
    return response.data.data;
  },

  // Получить всех мастеров
  getBarbers: async () => {
    const response = await api.get('/barbers');
    return response.data.data;
  },

  // Получить расписание мастера
  getBarberSchedule: async (barberId: string, date: string) => {
    const response = await api.get(`/barbers/${barberId}/schedule?date=${date}`);
    return response.data.data;
  },

  // Создать запись
  createBooking: async (bookingData: {
    serviceId: string;
    barberId: string;
    date: string;
    time: string;
    customerName: string;
    customerPhone: string;
    specialRequests?: string;
  }) => {
    try {
      const response = await api.post('/bookings', bookingData);
      return response.data.data;
    } catch (error: any) {
      throw error;
    }
  },

  // ============================================
  // ADMIN ENDPOINTS
  // ============================================

  // Логин админа
  adminLogin: async (username: string, password: string) => {
    const response = await api.post('/admin/login', { username, password });
    if (response.data.success && response.data.token) {
      localStorage.setItem('adminToken', response.data.token);
    }
    return response.data;
  },

  // Получить аналитику
  getAnalytics: async () => {
    const response = await api.get('/admin/analytics');
    return response.data.data;
  },

  // Получить все записи
  getAllBookings: async (filters?: { date?: string; barberId?: string; status?: string }) => {
    let url = '/admin/bookings?';
    if (filters?.date) url += `date=${filters.date}&`;
    if (filters?.barberId) url += `barberId=${filters.barberId}&`;
    if (filters?.status) url += `status=${filters.status}&`;

    const response = await api.get(url);
    return response.data.data;
  },

  // Обновить запись
  updateBooking: async (bookingId: string, updates: any) => {
    const response = await api.patch(`/admin/bookings/${bookingId}`, updates);
    return response.data.data;
  },

  // Удалить запись
  deleteBooking: async (bookingId: string) => {
    const response = await api.delete(`/admin/bookings/${bookingId}`);
    return response.data;
  },

  // Получить клиентов
  getCustomers: async () => {
    const response = await api.get('/admin/customers');
    return response.data.data;
  },

  // Получить инвентарь
  getInventory: async () => {
    const response = await api.get('/admin/inventory');
    return response.data.data;
  },

  // Обновить инвентарь
  updateInventory: async (itemId: string, stock: number) => {
    const response = await api.patch(`/admin/inventory/${itemId}`, { stock });
    return response.data.data;
  },

  // Заблокировать слот
  blockSlot: async (barberId: string, date: string, time: string, reason?: string) => {
    const response = await api.post('/admin/bookings/block-slot', {
      barberId,
      date,
      time,
      reason,
    });
    return response.data.data;
  },

  // ============================================
  // GEMINI AI ENDPOINTS
  // ============================================

  // Chat with Gemini AI (via backend to keep API key secure)
  chatWithGemini: async (message: string) => {
    const response = await api.post('/gemini/chat', { message });
    return response.data.data;
  },

  // Reset Gemini chat session
  resetGeminiSession: async () => {
    const response = await api.post('/gemini/reset');
    return response.data;
  },
};

export default apiService;
