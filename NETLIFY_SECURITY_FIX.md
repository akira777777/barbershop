# 🔒 Исправление проблемы безопасности Netlify

## Проблема

Netlify обнаружил секретные ключи в собранных файлах (`dist/assets/index-Boy0LvCh.js`), особенно `VITE_GEMINI_API_KEY`. Это происходит потому, что переменные окружения с префиксом `VITE_` встраиваются в клиентский бандл Vite, что делает их публичными.

## ✅ Решение

### Что было сделано:

1. **Создан backend endpoint для Gemini API**
   - `backend/src/controllers/geminiController.ts` - контроллер для обработки запросов к Gemini
   - `backend/src/routes/gemini.routes.ts` - маршруты для `/api/gemini/chat` и `/api/gemini/reset`

2. **Обновлен клиентский сервис**
   - `services/geminiService.ts` теперь вызывает backend endpoint вместо прямого обращения к Gemini API
   - API ключ больше не используется на клиенте

3. **Обновлена конфигурация**
   - `backend/src/config/environment.ts` - добавлена поддержка `GEMINI_API_KEY` (без префикса VITE_)
   - `backend/.env.example` - добавлен пример переменной `GEMINI_API_KEY`
   - `vite.config.ts` - удалены ссылки на `VITE_GEMINI_API_KEY`
   - `backend/package.json` - добавлена зависимость `@google/genai`

4. **Удалены клиентские зависимости от API ключа**
   - Ключ теперь используется только на сервере
   - Клиентский код не содержит секретов

## 📋 Что нужно сделать для деплоя:

### 1. Установить зависимости backend

```bash
cd backend
npm install
```

### 2. Настроить переменные окружения

**Для Netlify (Frontend):**
- Удалите `VITE_GEMINI_API_KEY` из переменных окружения Netlify (если была добавлена)
- Убедитесь, что `VITE_API_URL` указывает на ваш backend URL

**Для Backend (Netlify Functions или отдельный сервер):**
- Добавьте `GEMINI_API_KEY` (без префикса VITE_) в переменные окружения
- Получите ключ здесь: https://aistudio.google.com/app/apikey

### 3. Убедиться, что dist не коммитится

Проверьте `.gitignore`:
```
dist
dist-ssr
```

Если `dist` был закоммичен ранее, удалите его из истории:
```bash
git rm -r --cached dist
git commit -m "Remove dist directory from git"
```

### 4. Пересобрать проект

```bash
npm run build
```

Проверьте, что в `dist/assets/*.js` нет строк с `VITE_GEMINI_API_KEY` или реальными значениями ключей.

### 5. Задеплоить

После этих изменений Netlify больше не должен обнаруживать секреты в собранных файлах.

## 🔍 Проверка

После деплоя проверьте:
1. Netlify build logs не показывают обнаружение `VITE_GEMINI_API_KEY`
2. Telegram bot работает корректно (вызывает backend endpoint)
3. В Network tab браузера видно запросы к `/api/gemini/chat`

## ⚠️ Важно

- **Никогда не используйте префикс `VITE_` для секретных ключей**
- Все API ключи должны быть только на сервере
- Клиентский код должен вызывать backend endpoints, а не внешние API напрямую

## 📝 API Endpoints

### POST /api/gemini/chat
```json
{
  "message": "Hello, I want to book a haircut"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "response": "Hello! I'd be happy to help you book a haircut..."
  }
}
```

### POST /api/gemini/reset
Сбрасывает сессию чата.

Response:
```json
{
  "success": true,
  "message": "Chat session reset"
}
```
