# Netlify Deployment Script
Write-Host "🚀 Netlify Deployment Helper" -ForegroundColor Cyan
Write-Host ""

# Check if logged in
Write-Host "Checking Netlify authentication..." -ForegroundColor Yellow
$loginCheck = netlify status 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Not logged in to Netlify" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Please run: netlify login" -ForegroundColor White
    Write-Host "This will open your browser to authenticate." -ForegroundColor White
    Write-Host ""
    $response = Read-Host "Do you want to login now? (y/n)"
    if ($response -eq "y" -or $response -eq "Y") {
        netlify login
    } else {
        Write-Host "Please login first, then run this script again." -ForegroundColor Yellow
        exit 1
    }
}

Write-Host ""
Write-Host "📋 Deployment Options:" -ForegroundColor Cyan
Write-Host "1. Deploy to new site (first time)" -ForegroundColor White
Write-Host "2. Deploy to existing site" -ForegroundColor White
Write-Host "3. Show deployment status" -ForegroundColor White
Write-Host ""
$choice = Read-Host "Choose option (1-3)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "🚀 Initializing new Netlify site..." -ForegroundColor Green
        Write-Host ""
        Write-Host "⚠️  IMPORTANT: You'll need to set environment variables!" -ForegroundColor Yellow
        Write-Host "After linking, go to Netlify Dashboard → Site Settings → Environment Variables" -ForegroundColor Yellow
        Write-Host "See DEPLOY_NOW.md for the list of required variables." -ForegroundColor Yellow
        Write-Host ""
        netlify init
    }
    "2" {
        Write-Host ""
        Write-Host "🚀 Deploying to existing site..." -ForegroundColor Green
        netlify deploy --prod
    }
    "3" {
        Write-Host ""
        Write-Host "📊 Current Netlify status:" -ForegroundColor Cyan
        netlify status
    }
    default {
        Write-Host "Invalid choice. Exiting." -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "✅ Done!" -ForegroundColor Green
