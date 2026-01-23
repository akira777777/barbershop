# 🔌 Интеграция фронтенда с Backend API

Этот гайд поможет подключить ваш React-фронтенд к backend API.

## 📦 Шаг 1: Установка зависимостей (в папке frontend)

```bash
cd c:/Users/WW/Desktop/barbershop
npm install axios
# или
npm install
```

## 📁 Шаг 2: Создание API Service

Создайте файл `src/services/apiService.ts`:

```typescript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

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
    const response = await api.post('/bookings', bookingData);
    return response.data.data;
  },

  // ============================================
  // ADMIN ENDPOINTS
  // ============================================

  // Логин админа
  adminLogin: async (username: string, password: string) => {
    const response = await api.post('/admin/login', { username, password });
    if (response.data.success) {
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
};

export default apiService;
```

## 🔧 Шаг 3: Обновление компонентов

### 3.1. Обновите `App.tsx`:

Замените mock данные на реальные API вызовы:

```typescript
// В начале файла
import { useEffect, useState } from 'react';
import apiService from './services/apiService';

// В компоненте App
const [services, setServices] = useState([]);
const [barbers, setBarbers] = useState([]);

useEffect(() => {
  // Загрузить услуги и мастеров при монтировании
  const loadData = async () => {
    try {
      const [servicesData, barbersData] = await Promise.all([
        apiService.getServices(),
        apiService.getBarbers(),
      ]);
      setServices(servicesData);
      setBarbers(barbersData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  loadData();
}, []);
```

### 3.2. Обновите `BookingModal.tsx`:

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const booking = await apiService.createBooking({
      serviceId,
      barberId,
      date,
      time,
      customerName,
      customerPhone,
      specialRequests,
    });

    console.log('Booking created:', booking);
    setStep(3); // Success screen
  } catch (error: any) {
    console.error('Booking error:', error);
    alert(error.response?.data?.message || 'Ошибка при создании записи');
  }
};
```

### 3.3. Обновите `AdminDashboard.tsx`:

Добавьте логин:

```typescript
const [isLoggedIn, setIsLoggedIn] = useState(false);

const handleLogin = async (username: string, password: string) => {
  try {
    await apiService.adminLogin(username, password);
    setIsLoggedIn(true);
  } catch (error) {
    alert('Неверный логин или пароль');
  }
};

// Загрузка данных
useEffect(() => {
  if (isLoggedIn) {
    const loadAdminData = async () => {
      const [analytics, bookings, customers, inventory] = await Promise.all([
        apiService.getAnalytics(),
        apiService.getAllBookings(),
        apiService.getCustomers(),
        apiService.getInventory(),
      ]);
      // Обновите state
    };

    loadAdminData();
  }
}, [isLoggedIn]);
```

## 🚀 Шаг 4: Запуск

### Terminal 1 (Backend):
```bash
cd c:/Users/WW/Desktop/barbershop/backend
npm install
npm run db:push
npm run seed
npm run dev
```

### Terminal 2 (Frontend):
```bash
cd c:/Users/WW/Desktop/barbershop
npm run dev
```

## ✅ Проверка работы

1. Откройте http://localhost:5173
2. Попробуйте создать запись
3. Войдите в админку (admin / admin123)
4. Проверьте, что данные загружаются

## 🔍 Troubleshooting

### CORS ошибка?
Backend уже настроен на `http://localhost:5173`. Если ваш порт другой - измените в `.env`:
```
FRONTEND_URL=http://localhost:ВАШТПОРТ
```

### Cannot connect to database?
Установите PostgreSQL:
```bash
# Windows (через winget)
winget install PostgreSQL.PostgreSQL

# Или скачайте с https://www.postgresql.org/download/
```

После установки создайте БД:
```bash
psql -U postgres
CREATE DATABASE barbershop_db;
\q
```

---

**Готово!** Ваш фронтенд теперь работает с реальным backend 🎉
