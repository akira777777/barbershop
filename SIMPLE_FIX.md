# 🔧 Простое решение проблемы с паролем PostgreSQL

## Проблема
PostgreSQL отклоняет подключение из-за неправильного пароля.

## Решение (выполните в PowerShell от имени администратора)

### Шаг 1: Откройте PowerShell от имени администратора
- Нажмите `Win + X`
- Выберите **"Терминал (Администратор)"** или **"Windows PowerShell (Администратор)"**
- Подтвердите запрос UAC

### Шаг 2: Перейдите в папку проекта
```powershell
cd C:\Users\WW\Desktop\barbershop
```

### Шаг 3: Запустите скрипт сброса пароля
```powershell
.\reset-postgres-password.ps1
```

**Важно:** Скрипт должен показать сообщения о каждом шаге:
- ✅ Создание резервной копии
- ✅ Изменение метода аутентификации
- ✅ Перезапуск службы
- ✅ Установка пароля
- ✅ Возврат метода аутентификации
- ✅ Финальный перезапуск

Если вы видите ошибки - скопируйте их и сообщите.

### Шаг 4: Проверьте подключение
После успешного выполнения скрипта, проверьте подключение:

```powershell
$env:PGPASSWORD="password"
& "C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -c "SELECT version();"
```

Если команда выполнилась без ошибок - пароль установлен правильно!

### Шаг 5: Создайте базу данных и примените схему
```powershell
cd backend

# Создать базу данных (если её нет)
$env:PGPASSWORD="password"
& "C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -c "CREATE DATABASE barbershop_db;"

# Применить схему Prisma
npx prisma db push

# Заполнить тестовыми данными
npm run seed

# Запустить сервер
npm run dev
```

---

## Если скрипт не работает

### Альтернативный способ (ручное выполнение)

Выполните команды **по очереди** в PowerShell от имени администратора:

```powershell
# 1. Перейдите в папку данных PostgreSQL
cd "C:\Program Files\PostgreSQL\15\data"

# 2. Создайте резервную копию
Copy-Item pg_hba.conf pg_hba.conf.backup

# 3. Откройте pg_hba.conf в блокноте (от имени администратора!)
notepad pg_hba.conf
```

В блокноте найдите строки:
```
host    all             all             127.0.0.1/32            scram-sha-256
host    all             all             ::1/128                 scram-sha-256
```

И замените `scram-sha-256` на `trust`:
```
host    all             all             127.0.0.1/32            trust
host    all             all             ::1/128                 trust
```

Сохраните файл и закройте блокнот.

```powershell
# 4. Перезапустите службу PostgreSQL
Restart-Service postgresql-x64-15

# 5. Подождите 3 секунды
Start-Sleep -Seconds 3

# 6. Установите пароль
& "C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -c "ALTER USER postgres PASSWORD 'password';"

# 7. Верните scram-sha-256 обратно в pg_hba.conf
#    (откройте файл снова и замените trust обратно на scram-sha-256)

# 8. Перезапустите службу снова
Restart-Service postgresql-x64-15

# 9. Проверьте подключение
$env:PGPASSWORD="password"
& "C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -c "SELECT version();"
```

---

## Проверка успешности

Если команда `SELECT version();` выполнилась без ошибок - всё готово! ✅

Теперь можно:
1. Подключиться через pgAdmin с паролем `password`
2. Запустить `npx prisma db push` в папке `backend`
3. Запустить сервер `npm run dev`
