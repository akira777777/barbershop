# Test PostgreSQL Connection Script
# This script tests if password is set correctly

Write-Host "=== Testing PostgreSQL Connection ===" -ForegroundColor Cyan
Write-Host ""

$pgPath = "C:\Program Files\PostgreSQL\15\bin\psql.exe"

# Test 1: Try connecting without password (trust method)
Write-Host "Test 1: Trying to connect without password..." -ForegroundColor Yellow
$result1 = & $pgPath -U postgres -c "SELECT 'Connection successful!' as status;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   SUCCESS: Can connect without password" -ForegroundColor Green
    Write-Host "   This means trust authentication is active" -ForegroundColor Yellow
} else {
    Write-Host "   FAILED: Cannot connect without password" -ForegroundColor Red
    Write-Host "   Error: $result1" -ForegroundColor Red
}

Write-Host ""

# Test 2: Try connecting with password
Write-Host "Test 2: Trying to connect with password 'password'..." -ForegroundColor Yellow
$env:PGPASSWORD = "password"
$result2 = & $pgPath -U postgres -c "SELECT 'Connection successful!' as status;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   SUCCESS: Password 'password' works!" -ForegroundColor Green
} else {
    Write-Host "   FAILED: Password 'password' does not work" -ForegroundColor Red
    Write-Host "   Error: $result2" -ForegroundColor Red
}

Write-Host ""

# Test 3: Check if database exists
Write-Host "Test 3: Checking if barbershop_db exists..." -ForegroundColor Yellow
$env:PGPASSWORD = "password"
$dbCheck = & $pgPath -U postgres -lqt 2>&1 | Select-String "barbershop_db"
if ($dbCheck) {
    Write-Host "   SUCCESS: Database barbershop_db exists" -ForegroundColor Green
} else {
    Write-Host "   INFO: Database barbershop_db does not exist yet" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=== Test Complete ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "If Test 1 succeeded but Test 2 failed:" -ForegroundColor Yellow
Write-Host "  -> Password needs to be set. Run reset-postgres-password.ps1 as Administrator" -ForegroundColor White
Write-Host ""
Write-Host "If Test 2 succeeded:" -ForegroundColor Yellow
Write-Host "  -> Password is set correctly! You can proceed with:" -ForegroundColor White
Write-Host "     cd backend" -ForegroundColor Gray
Write-Host "     npx prisma db push" -ForegroundColor Gray
Write-Host ""
pause
