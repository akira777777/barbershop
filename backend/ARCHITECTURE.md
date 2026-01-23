# 📊 Архитектура Backend системы Blade & Fade

## 🗄️ ER-Диаграмма базы данных

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           DATABASE SCHEMA                                   │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────┐
│   AdminUsers     │  ← Таблица администраторов
├──────────────────┤
│ id (PK)          │
│ username (UQ)    │     Логин для админки
│ passwordHash     │     bcrypt хеш пароля
│ role             │     super_admin | admin | manager
│ createdAt        │
│ updatedAt        │
└──────────────────┘

┌──────────────────┐
│    Services      │  ← Каталог услуг
├──────────────────┤
│ id (PK)          │
│ name             │     "The Classic Cut", "Beard Sculpting"
│ duration         │     45, 30 (минуты)
│ price            │     35.00, 25.00 (Decimal)
│ description      │
│ category         │     hair | beard | combo | kids
│ videoUrl         │     Фоновое видео для карточки
│ isActive         │     true/false
│ createdAt        │
│ updatedAt        │
└─────────┬────────┘
          │
          │ One-to-Many
          │
          ▼
┌──────────────────┐
│     Barbers      │  ← Мастера барбершопа
├──────────────────┤
│ id (PK)          │
│ name             │     "Marcus The Blade"
│ role             │     "Master Barber"
│ image            │     URL аватара
│ specialties[]    │     ["Fades", "Razor Art"] (массив)
│ isActive         │     true/false
│ createdAt        │
│ updatedAt        │
└─────────┬────────┘
          │
          │ One-to-Many
          │
          ▼
┌──────────────────────────┐
│       Customers          │  ← CRM база клиентов
├──────────────────────────┤
│ id (PK)                  │
│ name                     │     Имя клиента
│ phone (UQ)               │     Уникальный телефон
│ email                    │
│ totalVisits              │     Счетчик визитов
│ lastVisit                │     Дата последнего визита
│ joinDate                 │     Дата первой записи
│ status                   │     new | active | churn_risk
│ preferredBarberId (FK)   │ ───► Любимый мастер
│ styleNotes               │     "Low fade, hard part on left"
│ notes                    │     Личные заметки
│ createdAt                │
│ updatedAt                │
└──────────┬───────────────┘
           │
           │ One-to-Many
           │
           ▼
┌────────────────────────────────┐
│          Bookings              │  ← Главная таблица записей
├────────────────────────────────┤
│ id (PK)                        │
│ serviceId (FK) ────────────────► Services
│ barberId (FK)  ────────────────► Barbers
│ customerId (FK) ────────────┘
│ date (Date)                    │     2026-01-25
│ time (String)                  │     "10:00 AM"
│ customerName                   │     Дублируем для новых клиентов
│ customerPhone                  │
│ specialRequests                │     "Покороче сзади"
│ status                         │     pending | confirmed | completed | cancelled | blocked
│ createdAt                      │
│ updatedAt                      │
└────────────────────────────────┘
         │
         │ UNIQUE INDEX: (barberId, date, time)
         │ ⚠️ Предотвращает двойные записи!
         │

┌──────────────────────────────┐
│       BlockedSlots           │  ← Блокировка слотов для админа
├──────────────────────────────┤
│ id (PK)                      │
│ barberId (FK) ───────────────► Barbers
│ date                         │
│ time                         │
│ reason                       │     "Обед", "Личное время"
│ createdBy                    │     ID админа
│ createdAt                    │
└──────────────────────────────┘
         │
         │ UNIQUE INDEX: (barberId, date, time)
         │

┌──────────────────────────────┐
│      InventoryItems          │  ← Склад расходников
├──────────────────────────────┤
│ id (PK)                      │
│ name                         │     "Matte Pomade (Strong)"
│ stock (Int)                  │     24
│ threshold (Int)              │     10 (порог для уведомления)
│ unit                         │     "tins", "bottles"
│ updatedAt                    │
└──────────────────────────────┘
         │
         │ INDEX: stock (для быстрого поиска low-stock)
         │

┌──────────────────────────────┐
│        SystemLogs            │  ← Логи уведомлений и событий
├──────────────────────────────┤
│ id (PK)                      │
│ type                         │     confirmation | reminder | review_request | inventory_alert | promo_sent
│ recipient                    │     Телефон или email
│ message                      │     Текст уведомления
│ status                       │     queued | sent | failed
│ timestamp                    │
│ bookingId (FK nullable)      │     Связь с записью
│ error                        │     Текст ошибки
└──────────────────────────────┘
```

## 🧠 Бизнес-логика

### 1. **Проверка коллизий при бронировании**

```typescript
// bookingController.ts, строка 35-50

// Алгоритм:
1. Клиент выбирает: serviceId, barberId, date, time
2. Backend проверяет:
   - Услуга существует и isActive = true?
   - Мастер существует и isActive = true?
   - На это (barberId + date + time) уже есть запись?
   - Этот слот заблокирован в BlockedSlots?
3. Если все ОК:
   - Создать/обновить Customer
   - Создать Booking
   - Создать SystemLog (подтверждение)
```

### 2. **Автоматическое создание клиентов**

```typescript
// bookingController.ts, строка 70-95

// Алгоритм:
1. Поиск клиента по телефону
2. Если найден:
   - Обновить totalVisits + 1
   - Обновить lastVisit = now
   - Изменить status с 'new' на 'active'
3. Если новый:
   - Создать нового Customer
   - totalVisits = 1
   - status = 'new'
```

### 3. **Drag-and-Drop в админке (обновление времени)**

```typescript
// bookingController.ts, updateBooking()

// Алгоритм:
1. PATCH /admin/bookings/:id { date: "2026-01-26", time: "03:00 PM" }
2. Проверить коллизию на новое время
3. Если свободно - обновить
4. Вернуть обновленную запись
```

### 4. **Инвентарь - автоматические уведомления**

```typescript
// inventoryController.ts, строка 60-75

// Алгоритм:
1. PATCH /admin/inventory/:id { stock: 4 }
2. Проверить: stock <= threshold?
3. Если да:
   - Создать SystemLog типа 'inventory_alert'
   - Message: "⚠️ Низкий остаток: Beard Oil (4 bottles)"
```

## 🔐 Безопасность

### Реализованные меры:

| Угроза | Решение | Файл |
|--------|---------|------|
| SQL Injection | Prisma ORM (параметризованные запросы) | `prisma/schema.prisma` |
| XSS | Zod валидация + санитизация | `validators/` |
| Несанкционированный доступ | JWT tokens, bcrypt пароли | `middleware/auth.middleware.ts` |
| Brute-force | Rate limiting (100 req/15min) | `app.ts` |
| CSRF | CORS настроен только на фронтенд | `app.ts` |

## 📡 API Endpoints Summary

### Public (без токена):
- `GET /api/services` - Все услуги
- `GET /api/barbers` - Все мастера
- `GET /api/barbers/:id/schedule?date=YYYY-MM-DD` - Расписание мастера
- `POST /api/bookings` - Создать запись

### Admin (требуют Bearer token):
- `POST /api/admin/login` - Логин
- `GET /api/admin/analytics` - Статистика
- `GET /api/admin/bookings` - Все записи
- `PATCH /api/admin/bookings/:id` - Изменить запись
- `GET /api/admin/customers` - CRM
- `GET /api/admin/inventory` - Склад

## 🚀 Production Checklist

Перед развертыванием в production:

- [ ] Изменить `JWT_SECRET` на надежный (32+ символов)
- [ ] Установить `NODE_ENV=production`
- [ ] Настроить SSL сертификат (https)
- [ ] Настроить backup базы данных
- [ ] Настроить мониторинг (PM2 или Docker)
- [ ] Настроить Telegram/Email уведомления
- [ ] Добавить rate limiting на admin routes
- [ ] Включить логирование в файл

---

**Архитектор**: Gemini AI  
**Дата**: 2026-01-23  
**Версия**: 1.0
