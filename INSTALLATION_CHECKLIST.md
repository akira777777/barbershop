# ✅ Чеклист установки и запуска Backend

## 📋 Предварительные требования

### 1. Node.js
- [ ] Установлен Node.js 18+
  ```bash
  node --version
  # Если нет: winget install OpenJS.NodeJS.LTS
  ```

### 2. PostgreSQL
- [ ] Установлен PostgreSQL 15+
  ```bash
  psql --version
  # Если нет: winget install PostgreSQL.PostgreSQL
  ```
- [ ] PostgreSQL запущен (проверьте в Services)
- [ ] Создана база данных `barbershop_db`
  ```sql
  # Откройте pgAdmin или psql:
  CREATE DATABASE barbershop_db;
  ```

---

## 🛠️ Установка Backend

### Шаг 1: Установить зависимости
```bash
cd c:\Users\WW\Desktop\barbershop\backend
npm install
```

**Ожидаемый результат:**
- [ ] Установлено ~600 пакетов
- [ ] Нет ошибок
- [ ] Создана папка `node_modules/`

### Шаг 2: Проверить .env файл
```bash
notepad .env
```

**Проверьте:**
- [ ] `DATABASE_URL` содержит правильный пароль PostgreSQL
- [ ] `PORT=3000`
- [ ] `JWT_SECRET` установлен
- [ ] `FRONTEND_URL=http://localhost:5173`

### Шаг 3: Создать таблицы
```bash
npx prisma db push
```

**Ожидаемый результат:**
- [ ] Сообщение "🚀 Your database is now in sync"
- [ ] Создано 8 таблиц в PostgreSQL

💡 **Проверка:** Откройте pgAdmin → barbershop_db → Schemas → Tables  
Должны быть: `services`, `barbers`, `customers`, `bookings`, и др.

### Шаг 4: Заполнить тестовыми данными
```bash
npm run seed
```

**Ожидаемый результат:**
- [ ] Сообщение "✅ Seeding completed successfully!"
- [ ] Создано:
  - 1 админ (admin / admin123)
  - 6 услуг
  - 3 мастера
  - 3 клиента
  - 5 товаров на складе

### Шаг 5: Запустить сервер
```bash
npm run dev
```

**Ожидаемый результат:**
```
╔══════════════════════════════════════════════╗
║   🪒 Blade & Fade - Backend Server         ║
╚══════════════════════════════════════════════╝

🚀 Server running on: http://localhost:3000
```

- [ ] Сервер запущен без ошибок
- [ ] Нет красных ошибок в консоли

---

## 🧪 Тестирование API

### Тест 1: Health Check
```bash
# Откройте браузер:
http://localhost:3000/api/health
```

**Ожидаемый результат:**
- [ ] Видите JSON: `{"success": true, "message": "🟢 Server is healthy"}`

### Тест 2: Получить услуги
```bash
http://localhost:3000/api/services
```

**Ожидаемый результат:**
- [ ] JSON с массивом из 6 услуг
- [ ] Каждая услуга содержит: `id`, `name`, `price`, `duration`

### Тест 3: Получить мастеров
```bash
http://localhost:3000/api/barbers
```

**Ожидаемый результат:**
- [ ] JSON с массивом из 3 мастеров
- [ ] Мастера: Marcus, Sarah, Elias

### Тест 4: Создать запись (Postman/Insomnia)
```http
POST http://localhost:3000/api/bookings
Content-Type: application/json

{
  "serviceId": "<UUID_ИЗ_SERVICES>",
  "barberId": "<UUID_ИЗ_BARBERS>",
  "date": "2026-01-30",
  "time": "10:00 AM",
  "customerName": "Тестовый Клиент",
  "customerPhone": "+7 999 000 1111"
}
```

**Ожидаемый результат:**
- [ ] Status 201 Created
- [ ] JSON с новой записью
- [ ] Поле `status`: "pending"

### Тест 5: Адм логин
```http
POST http://localhost:3000/api/admin/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

**Ожидаемый результат:**
- [ ] Status 200 OK
- [ ] JSON с `token` (JWT)
- [ ] Поле `user.role`: "super_admin"

### Тест 6: Аналитика (с токеном)
```http
GET http://localhost:3000/api/admin/analytics
Authorization: Bearer <TOKEN_ИЗ_ТЕСТА_5>
```

**Ожидаемый результат:**
- [ ] Status 200 OK
- [ ] JSON с `overview`, `charts`, `lowStockItems`
- [ ] `overview.totalBookings` > 0

---

## 🔌 Интеграция с фронтендом

### Шаг 1: Установить axios
```bash
cd c:\Users\WW\Desktop\barbershop
npm install axios
```

- [ ] Установлено без ошибок

### Шаг 2: Создать apiService
- [ ] Создан файл `src/services/apiService.ts`
- [ ] Скопирован код из `FRONTEND_INTEGRATION.md`

### Шаг 3: Обновить App.tsx
- [ ] Импортирован `apiService`
- [ ] `SERVICES` заменено на `apiService.getServices()`
- [ ] `BARBERS` заменено на `apiService.getBarbers()`

### Шаг 4: Обновить BookingModal
- [ ] `handleSubmit` использует `apiService.createBooking()`
- [ ] Обработка ошибок добавлена (try-catch)

### Шаг 5: Обновить AdminDashboard
- [ ] Добавлена логика `apiService.adminLogin()`
- [ ] Dashboard загружает данные через `apiService.getAnalytics()`

### Шаг 6: Запустить оба сервера

**Terminal 1 (Backend):**
```bash
cd c:\Users\WW\Desktop\barbershop\backend
npm run dev
```
- [ ] Backend работает на `:3000`

**Terminal 2 (Frontend):**
```bash
cd c:\Users\WW\Desktop\barbershop
npm run dev
```
- [ ] Frontend работает на `:5173`

### Шаг 7: Проверить работу

- [ ] Открыт `http://localhost:5173`
- [ ] Услуги загружаются с backend
- [ ] Мастера загружаются с backend
- [ ] Можно создать запись через форму
- [ ] Админка требует логин
- [ ] После логина (admin/admin123) открывается dashboard
- [ ] В dashboard отображается реальная аналитика

---

## 🎯 Финальная проверка

### Backend:
- [ ] Сервер запускается без ошибок
- [ ] Health check работает
- [ ] Все public endpoints работают
- [ ] Admin login работает
- [ ] Создание записи работает
- [ ] Проверка коллизий работает (повторная запись на то же время)

### Frontend:
- [ ] Загружает данные с API
- [ ] Форма бронирования работает
- [ ] Админка требует авторизацию
- [ ] Dashboard отображает реальные данные
- [ ] Можно изменять записи (drag-and-drop)

### Database:
- [ ] Prisma Studio работает (`npm run prisma:studio`)
- [ ] Можно просматривать данные в pgAdmin
- [ ] Seed данные загружены

---

## 📚 Дополнительные документы

- [ ] Прочитан `README.md` (инструкция по установке)
- [ ] Прочитан `API_REFERENCE.md` (справка по endpoints)
- [ ] Прочитан `ARCHITECTURE.md` (ER-диаграмма и архитектура)
- [ ] Прочитан `FRONTEND_INTEGRATION.md` (как подключить frontend)
- [ ] Прочитан `BACKEND_SUMMARY.md` (что создано)

---

## ✅ Готово!

Если все пункты отмечены - ваш backend полностью работает и готов к использованию! 🎉

---

## 🆘 Если что-то не работает

### Backend не запускается
1. Проверьте, что PostgreSQL запущен
2. Проверьте `.env` файл (пароль БД)
3. Проверьте логи в консоли

### "Cannot connect to database"
1. Убедитесь, что БД `barbershop_db` создана
2. Проверьте пароль в `DATABASE_URL`
3. Попробуйте подключиться через pgAdmin вручную

### "Port 3000 already in use"
1. Закройте другие программы на порту 3000
2. Или измените `PORT=3001` в `.env`

### CORS ошибки
1. Проверьте `FRONTEND_URL` в `.env`
2. Должен совпадать с портом вашего фронтенда

### Seed не работает
1. Выполните `npx prisma generate`
2. Повторите `npm run seed`

---

**Справка:**
- GitHub Issues: (если репозиторий публичный)
- Документация: все .md файлы в проекте
- Prisma Docs: https://www.prisma.io/docs
