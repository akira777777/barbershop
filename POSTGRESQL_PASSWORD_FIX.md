# 🔐 PostgreSQL Password Authentication Fix

**Проблема:** Неверный пароль для пользователя `postgres`

---

## 🔧 Решение 1: Использовать pgAdmin (GUI) - Самый простой способ

1. **Откройте pgAdmin** из меню Пуск
2. **Подключитесь к серверу:**
   - При первом запуске вас попросят ввести мастер-пароль (запомните его)
   - Затем подключитесь к серверу PostgreSQL (localhost:5432)
   - Введите пароль, который вы установили при установке PostgreSQL

3. **Создайте базу данных:**
   - Правой кнопкой на "Databases" → Create → Database
   - Name: `barbershop_db`
   - Owner: `postgres`
   - Сохраните

4. **Обновите `.env` файл** с правильным паролем:
   ```env
   DATABASE_URL="postgresql://postgres:ВАШ_ПАРОЛЬ@localhost:5432/barbershop_db"
   ```

---

## 🔧 Решение 2: Сбросить пароль через pgAdmin

1. Откройте pgAdmin
2. Подключитесь к серверу (используйте мастер-пароль)
3. Правой кнопкой на "Login/Group Roles" → postgres → Properties
4. Вкладка "Definition" → измените пароль
5. Сохраните

---

## 🔧 Решение 3: Использовать правильный пароль в команде

Если вы знаете пароль, используйте переменную окружения:

```powershell
$pgPath = "C:\Program Files\PostgreSQL\15\bin\psql.exe"
$env:PGPASSWORD = "ВАШ_ПАРОЛЬ"
& $pgPath -U postgres -c "CREATE DATABASE barbershop_db;"
```

---

## 🔧 Решение 4: Сбросить пароль через файл pg_hba.conf

1. Найдите файл `pg_hba.conf`:
   ```
   C:\Program Files\PostgreSQL\15\data\pg_hba.conf
   ```

2. Найдите строку:
   ```
   host    all             all             127.0.0.1/32            scram-sha-256
   ```

3. Временно измените на:
   ```
   host    all             all             127.0.0.1/32            trust
   ```

4. Перезапустите службу PostgreSQL:
   ```powershell
   Restart-Service postgresql-x64-15
   ```

5. Подключитесь без пароля и установите новый:
   ```powershell
   $pgPath = "C:\Program Files\PostgreSQL\15\bin\psql.exe"
   & $pgPath -U postgres -c "ALTER USER postgres PASSWORD 'password';"
   ```

6. Верните `pg_hba.conf` обратно на `scram-sha-256` и перезапустите службу

---

## ✅ Рекомендуемый подход

**Используйте pgAdmin** - это самый простой способ:
1. Откройте pgAdmin
2. Создайте базу данных через GUI
3. Обновите `.env` с правильным паролем

---

## 📝 После исправления пароля

1. Обновите `backend/.env`:
   ```env
   DATABASE_URL="postgresql://postgres:ВАШ_ПАРОЛЬ@localhost:5432/barbershop_db"
   ```

2. Создайте схему базы данных:
   ```powershell
   cd backend
   npx prisma db push
   ```

3. Заполните тестовыми данными:
   ```powershell
   npm run seed
   ```

4. Запустите backend:
   ```powershell
   npm run dev
   ```
