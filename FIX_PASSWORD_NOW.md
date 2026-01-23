# 🔧 СРОЧНОЕ РЕШЕНИЕ: Сброс пароля PostgreSQL

## ⚠️ ВАЖНО: Выполните все команды в PowerShell от имени администратора!

---

## 📋 Пошаговая инструкция

### Шаг 1: Откройте PowerShell от имени администратора

1. Нажмите `Win + X`
2. Выберите **"Windows PowerShell (Администратор)"** или **"Терминал (Администратор)"**
3. Подтвердите UAC

---

### Шаг 2: Выполните эти команды по порядку

**Скопируйте и вставьте каждую команду, нажимая Enter после каждой:**

```powershell
# 1. Перейдите в папку проекта
cd C:\Users\WW\Desktop\barbershop

# 2. Создайте резервную копию
$pgHbaPath = "C:\Program Files\PostgreSQL\15\data\pg_hba.conf"
Copy-Item $pgHbaPath "$pgHbaPath.backup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
Write-Host "Резервная копия создана" -ForegroundColor Green

# 3. Измените метод аутентификации на 'trust'
$content = Get-Content $pgHbaPath -Raw
$content = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+scram-sha-256', 'host    all             all             127.0.0.1/32            trust'
$content = $content -replace 'host\s+all\s+all\s+::1/128\s+scram-sha-256', 'host    all             all             ::1/128                 trust'
$content = $content -replace 'local\s+all\s+all\s+scram-sha-256', 'local   all             all                                     trust'
Set-Content $pgHbaPath -Value $content -NoNewline
Write-Host "Метод аутентификации изменен на 'trust'" -ForegroundColor Green

# 4. Перезапустите службу PostgreSQL
Restart-Service postgresql-x64-15
Start-Sleep -Seconds 3
Write-Host "Служба перезапущена" -ForegroundColor Green

# 5. Установите пароль 'password'
$pgPath = "C:\Program Files\PostgreSQL\15\bin\psql.exe"
& $pgPath -U postgres -c "ALTER USER postgres PASSWORD 'password';"
Write-Host "Пароль установлен!" -ForegroundColor Green

# 6. Верните scram-sha-256 обратно
$content = Get-Content $pgHbaPath -Raw
$content = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+trust', 'host    all             all             127.0.0.1/32            scram-sha-256'
$content = $content -replace 'host\s+all\s+all\s+::1/128\s+trust', 'host    all             all             ::1/128                 scram-sha-256'
$content = $content -replace 'local\s+all\s+all\s+trust', 'local   all             all                                     scram-sha-256'
Set-Content $pgHbaPath -Value $content -NoNewline
Write-Host "Метод аутентификации возвращен на 'scram-sha-256'" -ForegroundColor Green

# 7. Перезапустите службу снова
Restart-Service postgresql-x64-15
Start-Sleep -Seconds 3
Write-Host "Служба перезапущена" -ForegroundColor Green

# 8. Создайте базу данных
$env:PGPASSWORD = "password"
& $pgPath -U postgres -c "CREATE DATABASE barbershop_db;"
Write-Host "База данных создана!" -ForegroundColor Green

# 9. Проверьте подключение
& $pgPath -U postgres -d barbershop_db -c "SELECT 1;"
Write-Host "Подключение работает!" -ForegroundColor Green
```

---

### Шаг 3: После успешного выполнения

```powershell
cd C:\Users\WW\Desktop\barbershop\backend
npx prisma db push
npm run seed
npm run dev
```

---

## ✅ Если что-то пошло не так

Если команда `ALTER USER` выдает ошибку, попробуйте подключиться без пароля (после шага 4):

```powershell
$pgPath = "C:\Program Files\PostgreSQL\15\bin\psql.exe"
& $pgPath -U postgres
```

Затем в psql выполните:
```sql
ALTER USER postgres PASSWORD 'password';
\q
```

---

## 🆘 Альтернатива: Используйте pgAdmin

Если команды не работают:

1. Откройте **pgAdmin** из меню Пуск
2. При первом запуске установите мастер-пароль
3. Подключитесь к серверу PostgreSQL
4. Попробуйте разные пароли, которые вы могли установить
5. Или используйте функцию "Забыли пароль" в pgAdmin
6. Создайте базу данных `barbershop_db` через GUI
7. Обновите `.env` с правильным паролем
