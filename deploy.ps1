# PowerShell script to help with Netlify deployment
# Run this script to prepare for deployment

Write-Host "🚀 Barbershop Deployment Helper" -ForegroundColor Cyan
Write-Host ""

# Check if .env file exists
$envPath = "backend\.env"
if (Test-Path $envPath) {
    Write-Host "✅ Found backend\.env file" -ForegroundColor Green
} else {
    Write-Host "❌ backend\.env file not found!" -ForegroundColor Red
    Write-Host "   Please create it from backend\.env.example" -ForegroundColor Yellow
    exit 1
}

# Check if DATABASE_URL is set
$envContent = Get-Content $envPath -Raw
if ($envContent -match 'DATABASE_URL="postgresql://.*neon\.tech') {
    Write-Host "✅ Neon DB connection string detected" -ForegroundColor Green
} elseif ($envContent -match 'DATABASE_URL="postgresql://postgres:password@localhost') {
    Write-Host "⚠️  Using local PostgreSQL (not Neon DB)" -ForegroundColor Yellow
    Write-Host "   For production, update DATABASE_URL with your Neon connection string" -ForegroundColor Yellow
} else {
    Write-Host "❌ DATABASE_URL not properly configured" -ForegroundColor Red
    Write-Host "   Please update backend\.env with your Neon DB connection string" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Cyan
Write-Host "1. Update backend\.env with your Neon DB connection string" -ForegroundColor White
Write-Host "2. Run: cd backend; npm install; npm run prisma:generate; npm run prisma:migrate deploy; npm run seed" -ForegroundColor White
Write-Host "3. Test locally: npm run dev" -ForegroundColor White
Write-Host "4. Deploy to Netlify:" -ForegroundColor White
Write-Host "   - Go to https://app.netlify.com" -ForegroundColor White
Write-Host "   - Import your Git repository" -ForegroundColor White
Write-Host "   - Set environment variables (see NETLIFY_DEPLOYMENT.md)" -ForegroundColor White
Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "   - QUICK_DEPLOY.md - Fast track guide" -ForegroundColor White
Write-Host "   - DEPLOY_CHECKLIST.md - Detailed checklist" -ForegroundColor White
Write-Host "   - NETLIFY_DEPLOYMENT.md - Complete guide" -ForegroundColor White
Write-Host ""
