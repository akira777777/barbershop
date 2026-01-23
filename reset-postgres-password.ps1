# PostgreSQL Password Reset Script
# Run as Administrator: Right-click -> "Run as Administrator"

Write-Host "=== PostgreSQL Password Reset ===" -ForegroundColor Cyan
Write-Host ""

$pgHbaPath = "C:\Program Files\PostgreSQL\15\data\pg_hba.conf"
$pgPath = "C:\Program Files\PostgreSQL\15\bin\psql.exe"
$serviceName = "postgresql-x64-15"

# Check admin rights
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "ERROR: Script must be run as Administrator!" -ForegroundColor Red
    Write-Host "Right-click the file -> 'Run as Administrator'" -ForegroundColor Yellow
    pause
    exit 1
}

# Check if files exist
if (-not (Test-Path $pgHbaPath)) {
    Write-Host "ERROR: pg_hba.conf not found: $pgHbaPath" -ForegroundColor Red
    Write-Host "Please verify PostgreSQL installation path" -ForegroundColor Yellow
    pause
    exit 1
}

if (-not (Test-Path $pgPath)) {
    Write-Host "ERROR: psql.exe not found: $pgPath" -ForegroundColor Red
    Write-Host "Please verify PostgreSQL installation path" -ForegroundColor Yellow
    pause
    exit 1
}

# Check if service exists
try {
    $service = Get-Service -Name $serviceName -ErrorAction Stop
} catch {
    Write-Host "ERROR: PostgreSQL service '$serviceName' not found!" -ForegroundColor Red
    Write-Host "Please verify PostgreSQL service name" -ForegroundColor Yellow
    pause
    exit 1
}

try {
    Write-Host "1. Creating backup of pg_hba.conf..." -ForegroundColor Yellow
    $backupPath = "$pgHbaPath.backup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
    Copy-Item $pgHbaPath $backupPath -Force
    Write-Host "   Backup created: $backupPath" -ForegroundColor Green

    Write-Host "2. Changing authentication method to 'trust'..." -ForegroundColor Yellow
    $content = Get-Content $pgHbaPath -Raw -Encoding UTF8
    $content = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+scram-sha-256', 'host    all             all             127.0.0.1/32            trust'
    $content = $content -replace 'host\s+all\s+all\s+::1/128\s+scram-sha-256', 'host    all             all             ::1/128                 trust'
    $content = $content -replace 'local\s+all\s+all\s+scram-sha-256', 'local   all             all                                     trust'
    [System.IO.File]::WriteAllText($pgHbaPath, $content, [System.Text.Encoding]::UTF8)
    Write-Host "   Changes applied" -ForegroundColor Green

    Write-Host "3. Restarting PostgreSQL service..." -ForegroundColor Yellow
    Restart-Service $serviceName -Force -ErrorAction Stop
    # Wait for service to be fully started
    $timeout = 30
    $elapsed = 0
    do {
        Start-Sleep -Seconds 2
        $elapsed += 2
        $service = Get-Service -Name $serviceName
    } while ($service.Status -ne 'Running' -and $elapsed -lt $timeout)
    
    if ($service.Status -eq 'Running') {
        Write-Host "   Service restarted successfully" -ForegroundColor Green
    } else {
        Write-Host "   WARNING: Service may not be fully started" -ForegroundColor Yellow
    }

    Write-Host "4. Setting password 'password' for user postgres..." -ForegroundColor Yellow
    $env:PGPASSWORD = ""
    $result = & $pgPath -U postgres -c "ALTER USER postgres PASSWORD 'password';" 2>&1
    if ($LASTEXITCODE -eq 0 -or $result -match "ALTER ROLE") {
        Write-Host "   Password successfully set!" -ForegroundColor Green
    } else {
        Write-Host "   WARNING: Possible error setting password: $result" -ForegroundColor Yellow
    }

    Write-Host "5. Restoring authentication method to 'scram-sha-256'..." -ForegroundColor Yellow
    $content = Get-Content $pgHbaPath -Raw -Encoding UTF8
    $content = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+trust', 'host    all             all             127.0.0.1/32            scram-sha-256'
    $content = $content -replace 'host\s+all\s+all\s+::1/128\s+trust', 'host    all             all             ::1/128                 scram-sha-256'
    $content = $content -replace 'local\s+all\s+all\s+trust', 'local   all             all                                     scram-sha-256'
    [System.IO.File]::WriteAllText($pgHbaPath, $content, [System.Text.Encoding]::UTF8)
    Write-Host "   Changes applied" -ForegroundColor Green

    Write-Host "6. Final PostgreSQL service restart..." -ForegroundColor Yellow
    Restart-Service $serviceName -Force -ErrorAction Stop
    # Wait for service to be fully started
    $timeout = 30
    $elapsed = 0
    do {
        Start-Sleep -Seconds 2
        $elapsed += 2
        $service = Get-Service -Name $serviceName
    } while ($service.Status -ne 'Running' -and $elapsed -lt $timeout)
    
    if ($service.Status -eq 'Running') {
        Write-Host "   Service restarted successfully" -ForegroundColor Green
    } else {
        Write-Host "   WARNING: Service may not be fully started" -ForegroundColor Yellow
    }

    Write-Host "7. Creating database barbershop_db (if not exists)..." -ForegroundColor Yellow
    $env:PGPASSWORD = "password"
    $dbCheck = & $pgPath -U postgres -c "SELECT 1 FROM pg_database WHERE datname = 'barbershop_db';" 2>&1
    if ($dbCheck -notmatch "1") {
        $dbResult = & $pgPath -U postgres -c "CREATE DATABASE barbershop_db;" 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   Database created successfully!" -ForegroundColor Green
        } else {
            Write-Host "   WARNING: Database creation may have failed: $dbResult" -ForegroundColor Yellow
        }
    } else {
        Write-Host "   Database already exists" -ForegroundColor Green
    }

    Write-Host "8. Testing connection..." -ForegroundColor Yellow
    $testResult = & $pgPath -U postgres -d barbershop_db -c "SELECT 1;" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   Connection test successful!" -ForegroundColor Green
    } else {
        Write-Host "   WARNING: Connection test failed: $testResult" -ForegroundColor Yellow
    }

    Write-Host ""
    Write-Host "=== DONE! ===" -ForegroundColor Green
    Write-Host "Password for user 'postgres' is set to: password" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Now you can:" -ForegroundColor Yellow
    Write-Host "1. Connect via pgAdmin with password 'password'" -ForegroundColor White
    Write-Host "2. Run: cd backend; npx prisma db push" -ForegroundColor White
    Write-Host "3. Run: cd backend; npm run seed" -ForegroundColor White
    Write-Host ""

} catch {
    Write-Host ""
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Please check PostgreSQL installation and service status" -ForegroundColor Yellow
    Write-Host ""
}

pause
