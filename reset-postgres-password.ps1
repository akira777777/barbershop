# Скрипт для сброса пароля PostgreSQL
# Запустите от имени администратора: правой кнопкой -> "Запустить с правами администратора"

Write-Host "=== Сброс пароля PostgreSQL ===" -ForegroundColor Cyan
Write-Host ""

$pgHbaPath = "C:\Program Files\PostgreSQL\15\data\pg_hba.conf"
$pgPath = "C:\Program Files\PostgreSQL\15\bin\psql.exe"
$serviceName = "postgresql-x64-15"

# Проверка прав администратора
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "ОШИБКА: Скрипт должен быть запущен от имени администратора!" -ForegroundColor Red
    Write-Host "Правой кнопкой на файл -> 'Запустить с правами администратора'" -ForegroundColor Yellow
    pause
    exit 1
}

# Проверка существования файлов
if (-not (Test-Path $pgHbaPath)) {
    Write-Host "ОШИБКА: Файл pg_hba.conf не найден: $pgHbaPath" -ForegroundColor Red
    pause
    exit 1
}

if (-not (Test-Path $pgPath)) {
    Write-Host "ОШИБКА: psql.exe не найден: $pgPath" -ForegroundColor Red
    pause
    exit 1
}

Write-Host "1. Создание резервной копии pg_hba.conf..." -ForegroundColor Yellow
$backupPath = "$pgHbaPath.backup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
Copy-Item $pgHbaPath $backupPath -Force
Write-Host "   Резервная копия создана: $backupPath" -ForegroundColor Green

Write-Host "2. Изменение метода аутентификации на 'trust'..." -ForegroundColor Yellow
$content = Get-Content $pgHbaPath -Raw
$content = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+scram-sha-256', 'host    all             all             127.0.0.1/32            trust'
$content = $content -replace 'host\s+all\s+all\s+::1/128\s+scram-sha-256', 'host    all             all             ::1/128                 trust'
$content = $content -replace 'local\s+all\s+all\s+scram-sha-256', 'local   all             all                                     trust'
Set-Content $pgHbaPath -Value $content -NoNewline
Write-Host "   Изменения применены" -ForegroundColor Green

Write-Host "3. Перезапуск службы PostgreSQL..." -ForegroundColor Yellow
Restart-Service $serviceName -Force
Start-Sleep -Seconds 3
Write-Host "   Служба перезапущена" -ForegroundColor Green

Write-Host "4. Установка пароля 'password' для пользователя postgres..." -ForegroundColor Yellow
& $pgPath -U postgres -c "ALTER USER postgres PASSWORD 'password';" 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "   Пароль успешно установлен!" -ForegroundColor Green
} else {
    Write-Host "   Предупреждение: Возможна ошибка при установке пароля" -ForegroundColor Yellow
}

Write-Host "5. Возврат метода аутентификации на 'scram-sha-256'..." -ForegroundColor Yellow
$content = Get-Content $pgHbaPath -Raw
$content = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+trust', 'host    all             all             127.0.0.1/32            scram-sha-256'
$content = $content -replace 'host\s+all\s+all\s+::1/128\s+trust', 'host    all             all             ::1/128                 scram-sha-256'
$content = $content -replace 'local\s+all\s+all\s+trust', 'local   all             all                                     scram-sha-256'
Set-Content $pgHbaPath -Value $content -NoNewline
Write-Host "   Изменения применены" -ForegroundColor Green

Write-Host "6. Финальный перезапуск службы PostgreSQL..." -ForegroundColor Yellow
Restart-Service $serviceName -Force
Start-Sleep -Seconds 3
Write-Host "   Служба перезапущена" -ForegroundColor Green

Write-Host ""
Write-Host "=== ГОТОВО! ===" -ForegroundColor Green
Write-Host "Пароль для пользователя 'postgres' установлен: password" -ForegroundColor Cyan
Write-Host ""
Write-Host "Теперь вы можете:" -ForegroundColor Yellow
Write-Host "1. Подключиться через pgAdmin с паролем 'password'" -ForegroundColor White
Write-Host "2. Создать базу данных barbershop_db" -ForegroundColor White
Write-Host "3. Или запустить: cd backend && npx prisma db push" -ForegroundColor White
Write-Host ""
pause
