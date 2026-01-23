# 📡 API Endpoints Reference - Blade & Fade

## 🌐 Base URL
```
http://localhost:3000/api
```

---

## 🔓 PUBLIC ENDPOINTS (без авторизации)

### 1. Health Check
```http
GET /health
```

**Response:**
```json
{
  "success": true,
  "message": "🟢 Server is healthy",
  "timestamp": "2026-01-23T19:00:00Z",
  "environment": "development"
}
```

---

### 2. Получить все услуги
```http
GET /services
Query: ?category=hair|beard|combo|kids (optional)
```

**Response:**
```json
{
  "success": true,
  "count": 6,
  "data": [
    {
      "id": "uuid",
      "name": "The Classic Cut",
      "duration": 45,
      "price": "35.00",
      "description": "Precision haircut with hot towel finish",
      "category": "hair",
      "videoUrl": "https://...",
      "isActive": true
    }
  ]
}
```

---

### 3. Получить всех мастеров
```http
GET /barbers
```

**Response:**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "id": "uuid",
      "name": "Marcus The Blade",
      "role": "Master Barber",
      "image": "https://...",
      "specialties": ["Fades", "Razor Art"],
      "isActive": true
    }
  ]
}
```

---

### 4. Расписание мастера
```http
GET /barbers/:barberId/schedule?date=2026-01-25
```

**Response:**
```json
{
  "success": true,
  "data": {
    "barber": { ... },
    "date": "2026-01-25",
    "bookings": [
      {
        "id": "uuid",
        "time": "10:00 AM",
        "status": "confirmed",
        "service": { "name": "The Classic Cut" },
        "customer": { "name": "John Doe", "phone": "(555) 123-4567" }
      }
    ],
    "blockedSlots": [
      { "time": "12:00 PM", "reason": "Lunch break" }
    ]
  }
}
```

---

### 5. Создать запись (ГЛАВНЫЙ ENDPOINT!)
```http
POST /bookings
Content-Type: application/json
```

**Request Body:**
```json
{
  "serviceId": "uuid",
  "barberId": "uuid",
  "date": "2026-01-25",
  "time": "10:00 AM",
  "customerName": "Иван Петров",
  "customerPhone": "+7 (999) 123-4567",
  "specialRequests": "Покороче сзади"  // optional
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Запись успешно создана!",
  "data": {
    "id": "uuid",
    "serviceId": "...",
    "barberId": "...",
    "customerId": "uuid",  // Автосоздан если новый
    "date": "2026-01-25T00:00:00Z",
    "time": "10:00 AM",
    "status": "pending",
    "service": { ... },
    "barber": { ... },
    "customer": { ... }
  }
}
```

**Error Response (409 - Conflict):**
```json
{
  "success": false,
  "message": "Этот временной слот уже занят. Пожалуйста, выберите другое время"
}
```

**Validation Errors (400):**
```json
{
  "success": false,
  "message": "Ошибка валидации данных",
  "errors": [
    {
      "field": "date",
      "message": "Дата должна быть сегодня или в будущем"
    }
  ]
}
```

---

### 6. Получить запись по ID
```http
GET /bookings/:id
```

---

## 🔐 ADMIN ENDPOINTS (требуют JWT token)

**Заголовок для всех admin запросов:**
```
Authorization: Bearer <JWT_TOKEN>
```

### 1. Логин админа
```http
POST /admin/login
Content-Type: application/json
```

**Request:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "Успешный вход",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "username": "admin",
    "role": "super_admin"
  }
}
```

💡 **Сохраните token** в localStorage:
```javascript
localStorage.setItem('adminToken', response.data.token);
```

---

### 2. Получить профиль админа
```http
GET /admin/profile
Authorization: Bearer <token>
```

---

### 3. Аналитика для Dashboard
```http
GET /admin/analytics
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalBookings": 156,
      "todayBookings": 8,
      "weekBookings": 42,
      "totalCustomers": 73,
      "newCustomersThisMonth": 12,
      "monthlyRevenue": "2850.00",
      "lowStockCount": 2
    },
    "charts": {
      "bookingsByDay": [
        { "date": "2026-01-17", "bookings": 12 },
        ...
      ],
      "topServices": [
        { "name": "The Classic Cut", "count": 45 },
        ...
      ]
    },
    "lowStockItems": [ ... ]
  }
}
```

---

### 4. Получить все записи
```http
GET /admin/bookings?date=2026-01-25&barberId=uuid&status=confirmed
Authorization: Bearer <token>
```

**Query Parameters (все optional):**
- `date` - фильтр по дате (YYYY-MM-DD)
- `barberId` - фильтр по мастеру
- `status` - pending | confirmed | completed | cancelled | blocked

---

### 5. Обновить запись (Drag-and-Drop!)
```http
PATCH /admin/bookings/:id
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "date": "2026-01-26",        // optional
  "time": "03:00 PM",          // optional
  "status": "confirmed",       // optional
  "specialRequests": "..."     // optional
}
```

💡 **Используется для:**
- Drag-and-drop в календаре (изменение даты/времени)
- Изменение статуса записи
- Обновление пожеланий

---

### 6. Удалить запись
```http
DELETE /admin/bookings/:id
Authorization: Bearer <token>
```

---

### 7. Заблокировать временной слот
```http
POST /admin/bookings/block-slot
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "barberId": "uuid",
  "date": "2026-01-25",
  "time": "12:00 PM",
  "reason": "Lunch break"  // optional
}
```

---

### 8. CRM - Все клиенты
```http
GET /admin/customers?status=active&search=Иван
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` - new | active | churn_risk
- `search` - поиск по имени, телефону, email

**Response:**
```json
{
  "success": true,
  "count": 25,
  "data": [
    {
      "id": "uuid",
      "name": "Alex Thompson",
      "phone": "(555) 123-4567",
      "email": "alex@example.com",
      "totalVisits": 12,
      "lastVisit": "2023-10-12T00:00:00Z",
      "joinDate": "2022-06-15T00:00:00Z",
      "status": "active",
      "preferredBarber": {
        "id": "uuid",
        "name": "Marcus The Blade"
      },
      "styleNotes": "Low fade, hard part on left"
    }
  ]
}
```

---

### 9. История клиента
```http
GET /admin/customers/:id
Authorization: Bearer <token>
```

**Response включает:**
- Полная информация о клиенте
- Все его записи (история визитов)
- Любимый мастер
- Предпочтения

---

### 10. Обновить клиента
```http
PATCH /admin/customers/:id
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "name": "...",
  "email": "...",
  "preferredBarberId": "uuid",
  "styleNotes": "Update notes",
  "notes": "Likes espresso",
  "status": "active"
}
```

---

### 11. Склад - Весь инвентарь
```http
GET /admin/inventory?lowStock=true
Authorization: Bearer <token>
```

**Query Parameters:**
- `lowStock=true` - только товары с остатком ≤ threshold

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "id": "uuid",
      "name": "Beard Oil (Sandalwood)",
      "stock": 5,
      "threshold": 8,
      "unit": "bottles",
      "updatedAt": "..."
    }
  ]
}
```

---

### 12. Обновить остаток товара
```http
PATCH /admin/inventory/:id
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "stock": 20,      // optional
  "threshold": 10   // optional
}
```

💡 **Автоматика:**
- Если новый `stock ≤ threshold`, создастся SystemLog с типом `inventory_alert`

---

## ⚠️ Error Responses

### 400 - Bad Request (валидация)
```json
{
  "success": false,
  "message": "Ошибка валидации данных",
  "errors": [
    { "field": "date", "message": "..." }
  ]
}
```

### 401 - Unauthorized
```json
{
  "success": false,
  "message": "Необходима авторизация. Укажите токен в заголовке Authorization"
}
```

### 404 - Not Found
```json
{
  "success": false,
  "message": "Запись не найдена"
}
```

### 409 - Conflict
```json
{
  "success": false,
  "message": "Этот временной слот уже занят"
}
```

### 429 - Too Many Requests (Rate Limit)
```json
{
  "success": false,
  "message": "Слишком много запросов с вашего IP, попробуйте позже"
}
```

### 500 - Internal Server Error
```json
{
  "success": false,
  "message": "Внутренняя ошибка сервера"
}
```

---

## 🧪 Тестирование с cURL

### Создать запись:
```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": "service-uuid",
    "barberId": "barber-uuid",
    "date": "2026-01-25",
    "time": "10:00 AM",
    "customerName": "Test User",
    "customerPhone": "+7 999 123 4567"
  }'
```

### Логин админа:
```bash
curl -X POST http://localhost:3000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

### Получить аналитику:
```bash
curl http://localhost:3000/api/admin/analytics \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

**📝 Note:** Все endpoints возвращают JSON. Все даты в формате ISO 8601. Время в формате "HH:MM AM/PM".
