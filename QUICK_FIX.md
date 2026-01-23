# 🔧 Быстрое решение проблемы с паролем PostgreSQL

## ✅ Решение: Запустите скрипт от имени администратора

1. **Найдите файл:** `reset-postgres-password.ps1` в корне проекта

2. **Запустите от имени администратора:**
   - Правой кнопкой на файл `reset-postgres-password.ps1`
   - Выберите "Запустить с правами администратора"
   - Подтвердите выполнение скрипта

3. **Скрипт автоматически:**
   - Создаст резервную копию конфигурации
   - Временно изменит метод аутентификации
   - Установит пароль `password` для пользователя `postgres`
   - Вернет безопасную аутентификацию

4. **После выполнения скрипта:**
   ```powershell
   cd backend
   npx prisma db push
   npm run seed
   npm run dev
   ```

---

## 🔄 Альтернатива: Ручной способ

Если скрипт не работает, выполните вручную:

### Шаг 1: Откройте pg_hba.conf от имени администратора
```
C:\Program Files\PostgreSQL\15\data\pg_hba.conf
```

### Шаг 2: Найдите и замените строки:
**Было:**
```
host    all             all             127.0.0.1/32            scram-sha-256
host    all             all             ::1/128                 scram-sha-256
local   all             all                                     scram-sha-256
```

**Стало:**
```
host    all             all             127.0.0.1/32            trust
host    all             all             ::1/128                 trust
local   all             all                                     trust
```

### Шаг 3: Перезапустите службу
```powershell
Restart-Service postgresql-x64-15
```

### Шаг 4: Установите пароль
```powershell
$pgPath = "C:\Program Files\PostgreSQL\15\bin\psql.exe"
& $pgPath -U postgres -c "ALTER USER postgres PASSWORD 'password';"
```

### Шаг 5: Верните scram-sha-256 обратно
Замените `trust` обратно на `scram-sha-256` в pg_hba.conf

### Шаг 6: Перезапустите службу снова
```powershell
Restart-Service postgresql-x64-15
```

---

## ✅ Проверка

После выполнения попробуйте подключиться через pgAdmin:
- Host: `localhost`
- Port: `5432`
- Username: `postgres`
- Password: `password`

Или создайте базу данных через командную строку:
```powershell
$pgPath = "C:\Program Files\PostgreSQL\15\bin\psql.exe"
$env:PGPASSWORD = "password"
& $pgPath -U postgres -c "CREATE DATABASE barbershop_db;"
```
