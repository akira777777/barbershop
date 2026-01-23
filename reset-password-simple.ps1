# Простой скрипт для сброса пароля PostgreSQL
# Запустите от имени администратора!

Write-Host "=== Сброс пароля PostgreSQL ===" -ForegroundColor Cyan
Write-Host ""

$pgHbaPath = "C:\Program Files\PostgreSQL\15\data\pg_hba.conf"
$pgPath = "C:\Program Files\PostgreSQL\15\bin\psql.exe"
$serviceName = "postgresql-x64-15"

# Проверка прав администратора
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "ОШИБКА: Запустите от имени администратора!" -ForegroundColor Red
    Write-Host "Правой кнопкой -> 'Запустить с правами администратора'" -ForegroundColor Yellow
    Read-Host "Нажмите Enter для выхода"
    exit 1
}

try {
    # Шаг 1: Резервная копия
    Write-Host "[1/8] Создание резервной копии..." -ForegroundColor Yellow
    $backupPath = "$pgHbaPath.backup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
    Copy-Item $pgHbaPath $backupPath -Force
    Write-Host "       Резервная копия: $backupPath" -ForegroundColor Green

    # Шаг 2: Изменить на trust
    Write-Host "[2/8] Изменение метода аутентификации..." -ForegroundColor Yellow
    $content = Get-Content $pgHbaPath -Raw -Encoding UTF8
    $content = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+scram-sha-256', 'host    all             all             127.0.0.1/32            trust'
    $content = $content -replace 'host\s+all\s+all\s+::1/128\s+scram-sha-256', 'host    all             all             ::1/128                 trust'
    $content = $content -replace 'local\s+all\s+all\s+scram-sha-256', 'local   all             all                                     trust'
    [System.IO.File]::WriteAllText($pgHbaPath, $content, [System.Text.Encoding]::UTF8)
    Write-Host "       Готово" -ForegroundColor Green

    # Шаг 3: Перезапуск службы
    Write-Host "[3/8] Перезапуск службы PostgreSQL..." -ForegroundColor Yellow
    Restart-Service $serviceName -Force
    Start-Sleep -Seconds 3
    Write-Host "       Готово" -ForegroundColor Green

    # Шаг 4: Установка пароля
    Write-Host "[4/8] Установка пароля 'password'..." -ForegroundColor Yellow
    $result = & $pgPath -U postgres -c "ALTER USER postgres PASSWORD 'password';" 2>&1
    if ($LASTEXITCODE -eq 0 -or $result -match "ALTER ROLE") {
        Write-Host "       Пароль установлен!" -ForegroundColor Green
    } else {
        Write-Host "       Предупреждение: $result" -ForegroundColor Yellow
    }

    # Шаг 5: Вернуть scram-sha-256
    Write-Host "[5/8] Возврат безопасной аутентификации..." -ForegroundColor Yellow
    $content = Get-Content $pgHbaPath -Raw -Encoding UTF8
    $content = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+trust', 'host    all             all             127.0.0.1/32            scram-sha-256'
    $content = $content -replace 'host\s+all\s+all\s+::1/128\s+trust', 'host    all             all             ::1/128                 scram-sha-256'
    $content = $content -replace 'local\s+all\s+all\s+trust', 'local   all             all                                     scram-sha-256'
    [System.IO.File]::WriteAllText($pgHbaPath, $content, [System.Text.Encoding]::UTF8)
    Write-Host "       Готово" -ForegroundColor Green

    # Шаг 6: Финальный перезапуск
    Write-Host "[6/8] Финальный перезапуск службы..." -ForegroundColor Yellow
    Restart-Service $serviceName -Force
    Start-Sleep -Seconds 3
    Write-Host "       Готово" -ForegroundColor Green

    # Шаг 7: Создание базы данных
    Write-Host "[7/8] Создание базы данных barbershop_db..." -ForegroundColor Yellow
    $env:PGPASSWORD = "password"
    $dbResult = & $pgPath -U postgres -c "SELECT 1 FROM pg_database WHERE datname = 'barbershop_db';" 2>&1
    if ($dbResult -notmatch "1") {
        & $pgPath -U postgres -c "CREATE DATABASE barbershop_db;" 2>&1 | Out-Null
        Write-Host "       База данных создана!" -ForegroundColor Green
    } else {
        Write-Host "       База данных уже существует" -ForegroundColor Yellow
    }

    # Шаг 8: Проверка подключения
    Write-Host "[8/8] Проверка подключения..." -ForegroundColor Yellow
    $testResult = & $pgPath -U postgres -d barbershop_db -c "SELECT 1;" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "       Подключение работает!" -ForegroundColor Green
    } else {
        Write-Host "       Ошибка: $testResult" -ForegroundColor Red
    }

    Write-Host ""
    Write-Host "=== ГОТОВО! ===" -ForegroundColor Green
    Write-Host "Пароль установлен: password" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Теперь выполните:" -ForegroundColor Yellow
    Write-Host "  cd backend" -ForegroundColor White
    Write-Host "  npx prisma db push" -ForegroundColor White
    Write-Host "  npm run seed" -ForegroundColor White
    Write-Host "  npm run dev" -ForegroundColor White

} catch {
    Write-Host ""
    Write-Host "ОШИБКА: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Проверьте, что PostgreSQL установлен и служба запущена" -ForegroundColor Yellow
}

Write-Host ""
Read-Host "Нажмите Enter для выхода"
