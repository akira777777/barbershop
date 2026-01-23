# 🚀 Полное руководство по запуску Blade & Fade Backend

## ✅ Что уже готово

✔️ **Полная backend архитектура** (Node.js + Express + PostgreSQL)  
✔️ **8 таблиц базы данных** (Services, Barbers, Customers, Bookings, и др.)  
✔️ **REST API** с 20+ endpoints  
✔️ **Безопасность** (JWT, bcrypt, валидация, rate limiting)  
✔️ **Seed данные** (тестовые мастера, услуги, клиенты)  

---

## 📋 Требования

Перед началом установите:

### 1. Node.js 18+
```bash
# Проверка установки
node --version

# Установка (если нет)
winget install OpenJS.NodeJS.LTS
```

### 2. PostgreSQL 15+
```bash
# Проверка установки
psql --version

# Установка
winget install PostgreSQL.PostgreSQL
```

**После установки PostgreSQL:**

1. Откройте **pgAdmin** (появится в меню Пуск)
2. Создайте новую БД:
   - Имя: `barbershop_db`
   - Владелец: `postgres`
   - Пароль по умолчанию: `password` (смените при необходимости)

**ИЛИ** через командную строку:

```bash
# Открыть psql
psql -U postgres

# Создать БД
CREATE DATABASE barbershop_db;

# Выйти
\q
```

---

## 🛠️ Установка Backend

### Шаг 1: Перейти в папку backend

```bash
cd c:\Users\WW\Desktop\barbershop\backend
```

### Шаг 2: Установить зависимости

```bash
npm install
```

Это установит:
- Express (веб-сервер)
- Prisma (ORM)
- JWT (авторизация)
- Zod (валидация)
- И многое другое...

### Шаг 3: Настроить переменные окружения

Файл `.env` уже создан! Проверьте его:

```bash
notepad .env
```

**Убедитесь, что DATABASE_URL правильный:**

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/barbershop_db"
#                        ↑        ↑
#                     username  password
```

Если ваш пароль PostgreSQL другой - измените!

### Шаг 4: Создать таблицы в БД (миграция)

```bash
npx prisma db push
```

Эта команда:
- Создаст все 8 таблиц
- Настроит индексы
- Создаст связи между таблицами

### Шаг 5: Заполнить тестовыми данными

```bash
npm run seed
```

Это создаст:
- ✅ Админа (admin / admin123)
- ✅ 6 услуг
- ✅ 3 мастера
- ✅ 3 тестовых клиента
- ✅ 5 товаров на складе
- ✅ 2 примерных записи

### Шаг 6: Запустить сервер

```bash
npm run dev
```

Вы должны увидеть:

```
╔══════════════════════════════════════════════╗
║   🪒 Blade & Fade - Backend Server         ║
╚══════════════════════════════════════════════╝

🚀 Server running on: http://localhost:3000
📊 Environment: development
🗄️  Database: Connected to PostgreSQL

📡 Available endpoints:
   - GET  http://localhost:3000/api/health
   - GET  http://localhost:3000/api/services
   ...
```

---

## 🧪 Проверка работы API

### Тест 1: Health Check

Откройте браузер:
```
http://localhost:3000/api/health
```

Должны увидеть:
```json
{
  "success": true,
  "message": "🟢 Server is healthy"
}
```

### Тест 2: Получить услуги

```
http://localhost:3000/api/services
```

Должны увидеть список из 6 услуг.

### Тест 3: Создать запись (через Postman/curl)

```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": "UUID_УСЛУГИ",
    "barberId": "UUID_МАСТЕРА",
    "date": "2026-01-25",
    "time": "10:00 AM",
    "customerName": "Иван Иванов",
    "customerPhone": "+7 (999) 111-22-33"
  }'
```

(UUID возьмите из предыдущего запроса `/api/services`)

---

## 🔌 Подключение фронтенда

Читайте: **`FRONTEND_INTEGRATION.md`** в корне проекта.

Кратко:
1. Установите `axios` в фронтенде
2. Создайте `apiService.ts`
3. Замените mock данные на API вызовы
4. Запустите оба сервера:
   - Backend: `localhost:3000`
   - Frontend: `localhost:5173`

---

## 📊 Дополнительные команды

### Просмотр БД через Prisma Studio

```bash
npm run prisma:studio
```

Откроется веб-интерфейс на `localhost:5555` для просмотра/редактирования данных.

### Сброс БД (удалить все и пересоздать)

```bash
npm run db:reset
```

### Компиляция в production

```bash
npm run build
npm start
```

---

## ❓ Troubleshooting

### Ошибка: "Cannot connect to database"

**Решение:**
1. Убедитесь, что PostgreSQL запущен (проверьте в Services.msc)
2. Проверьте пароль в `.env`
3. Попробуйте подключиться через pgAdmin вручную

### Ошибка: "Port 3000 already in use"

**Решение:**
Измените порт в `.env`:
```env
PORT=3001
```

### Ошибка при `npm run seed`

**Решение:**
Сначала выполните:
```bash
npx prisma generate
```

Затем повторите seed.

---

## 📚 Дополнительные ресурсы

- **ARCHITECTURE.md** - Полная ER-диаграмма и архитектура
- **FRONTEND_INTEGRATION.md** - Гайд по интеграции
- **prisma/schema.prisma** - Схема БД
- **src/routes/index.ts** - Все API endpoints

---

## 🎯 Следующие шаги

1. ✅ Установите PostgreSQL
2. ✅ Выполните все команды выше
3. ✅ Проверьте API через браузер
4. 🔄 Подключите фронтенд (см. FRONTEND_INTEGRATION.md)
5. 🔄 Настройте Telegram Bot (опционально)
6. 🔄 Настройте Email уведомления (опционально)

---

**Готово к работе! 🚀**

При возникновении проблем - проверьте логи в консоли, там будут детальные ошибки.
