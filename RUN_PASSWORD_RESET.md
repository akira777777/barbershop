# 🚨 СРОЧНО: Запустите скрипт сброса пароля

## ⚠️ Проблема: Пароль PostgreSQL все еще неверный

Ошибка показывает, что аутентификация не проходит. Нужно сбросить пароль.

---

## ✅ РЕШЕНИЕ: Выполните команду ниже

**Скопируйте и выполните эту команду в PowerShell (от имени администратора):**

```powershell
cd C:\Users\WW\Desktop\barbershop; .\reset-password-simple.ps1
```

**ИЛИ** правой кнопкой на файл `reset-password-simple.ps1` → "Запустить с правами администратора"

---

## 📋 Что делает скрипт:

1. ✅ Создает резервную копию конфигурации
2. ✅ Временно меняет метод аутентификации на `trust`
3. ✅ Устанавливает пароль `password`
4. ✅ Возвращает безопасную аутентификацию
5. ✅ Создает базу данных `barbershop_db`
6. ✅ Проверяет подключение

---

## 🔄 После выполнения скрипта:

```powershell
cd backend
npx prisma db push
npm run seed
npm run dev
```

---

## 🆘 Если скрипт не работает:

Выполните команды вручную в PowerShell от имени администратора:

```powershell
# 1. Резервная копия
$pgHbaPath = "C:\Program Files\PostgreSQL\15\data\pg_hba.conf"
Copy-Item $pgHbaPath "$pgHbaPath.backup"

# 2. Изменить на trust
$content = Get-Content $pgHbaPath -Raw
$content = $content -replace 'scram-sha-256', 'trust'
[System.IO.File]::WriteAllText($pgHbaPath, $content, [System.Text.Encoding]::UTF8)

# 3. Перезапустить службу
Restart-Service postgresql-x64-15
Start-Sleep -Seconds 3

# 4. Установить пароль
$pgPath = "C:\Program Files\PostgreSQL\15\bin\psql.exe"
& $pgPath -U postgres -c "ALTER USER postgres PASSWORD 'password';"

# 5. Вернуть scram-sha-256
$content = Get-Content $pgHbaPath -Raw
$content = $content -replace 'trust', 'scram-sha-256'
[System.IO.File]::WriteAllText($pgHbaPath, $content, [System.Text.Encoding]::UTF8)

# 6. Перезапустить службу
Restart-Service postgresql-x64-15
Start-Sleep -Seconds 3

# 7. Создать базу данных
$env:PGPASSWORD = "password"
& $pgPath -U postgres -c "CREATE DATABASE barbershop_db;"
```

---

**После этого попробуйте снова:**
```powershell
cd backend
npx prisma db push
```
