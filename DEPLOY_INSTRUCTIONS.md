# 🚀 Deploy Instructions - Choose Your Method

## Method 1: Deploy via Netlify CLI (Recommended)

### Step 1: Login to Netlify
```powershell
netlify login
```
This will open your browser to authenticate.

### Step 2: Initialize Site (First Time Only)
```powershell
netlify init
```
Follow the prompts:
- Create & configure a new site
- Choose your team
- Site name (or leave blank for auto-generated)

### Step 3: Set Environment Variables
After initialization, set environment variables:

**Option A: Via Netlify Dashboard**
1. Go to https://app.netlify.com
2. Select your site
3. Site Settings → Environment Variables
4. Add all variables (see list below)

**Option B: Via CLI**
```powershell
netlify env:set DATABASE_URL "your-neon-connection-string"
netlify env:set NODE_ENV "production"
netlify env:set PORT "8888"
netlify env:set JWT_SECRET "your-secret-key-min-20-chars"
netlify env:set JWT_EXPIRES_IN "7d"
netlify env:set DEFAULT_ADMIN_USERNAME "admin"
netlify env:set DEFAULT_ADMIN_PASSWORD "secure-password"
netlify env:set FRONTEND_URL "https://your-site.netlify.app"
```

### Step 4: Deploy
```powershell
# Deploy to production
netlify deploy --prod

# Or deploy a draft first
netlify deploy
```

### Step 5: Verify
Visit your site URL (shown after deploy) and test:
- `https://your-site.netlify.app/api/health`
- `https://your-site.netlify.app`

---

## Method 2: Deploy via Netlify Web Dashboard

### Step 1: Connect Repository
1. Go to https://app.netlify.com
2. Click **"Add new site"** → **"Import an existing project"**
3. Choose **GitHub** (or your Git provider)
4. Authorize Netlify
5. Select **`barbershop`** repository
6. Click **"Next"**

### Step 2: Configure Build
Netlify auto-detects from `netlify.toml`, but verify:
- **Build command**: `cd backend && npm install && npm run prisma:generate && npm run build && cd .. && npm install && npm run build`
- **Publish directory**: `dist`
- **Functions directory**: `netlify/functions`

### Step 3: Set Environment Variables
Click **"Show advanced"** → **"New variable"** and add:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/barbershop_db
NODE_ENV=production
PORT=8888
JWT_SECRET=super-secret-jwt-key-change-me-in-production-12345
JWT_EXPIRES_IN=7d
DEFAULT_ADMIN_USERNAME=admin
DEFAULT_ADMIN_PASSWORD=admin123
FRONTEND_URL=https://your-site-name.netlify.app
```

**⚠️ Important:**
- Update `DATABASE_URL` with Neon DB connection string
- Update `FRONTEND_URL` after first deploy with your actual Netlify URL
- Change `JWT_SECRET` to a strong random string (20+ characters)

### Step 4: Deploy
Click **"Deploy site"** and wait for build to complete.

---

## Required Environment Variables

Copy these to Netlify (Dashboard → Site Settings → Environment Variables):

```env
# Database (REQUIRED - Get from https://console.neon.tech)
DATABASE_URL=postgresql://user:pass@host.neon.tech/db?sslmode=require

# Server (REQUIRED)
NODE_ENV=production
PORT=8888

# Security (REQUIRED - CHANGE THESE!)
JWT_SECRET=your-super-secret-jwt-key-minimum-20-characters-long
JWT_EXPIRES_IN=7d

# Admin (REQUIRED - CHANGE PASSWORD!)
DEFAULT_ADMIN_USERNAME=admin
DEFAULT_ADMIN_PASSWORD=your-secure-admin-password-here

# Frontend (REQUIRED - Update after first deploy)
FRONTEND_URL=https://your-site-name.netlify.app
```

### Optional Variables:
```env
TELEGRAM_BOT_TOKEN=your-telegram-bot-token
TELEGRAM_CHAT_ID=your-telegram-chat-id
GEMINI_API_KEY=your_gemini_api_key_here
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

---

## Quick Deploy Script

Run the helper script:
```powershell
powershell -ExecutionPolicy Bypass -File deploy-netlify.ps1
```

---

## After Deployment

1. **Get your site URL** from Netlify Dashboard
2. **Update `FRONTEND_URL`** environment variable with your actual URL
3. **Set up Neon DB** (if not done):
   - Go to https://console.neon.tech
   - Create project → Copy connection string
   - Update `DATABASE_URL` in Netlify
4. **Trigger new deploy** (or push a commit)
5. **Test your site**: `https://your-site.netlify.app/api/health`

---

## Troubleshooting

### Build Fails
- Check build logs in Netlify Dashboard
- Verify all environment variables are set
- Ensure Node.js version is 18+

### Database Connection Errors
- Verify `DATABASE_URL` is correct
- Ensure connection string includes `?sslmode=require`
- Check Neon DB project is active

### Function Errors
- Check Netlify function logs
- Verify Prisma client is generated during build
- Check environment variables are set

---

**Ready to deploy? Choose Method 1 (CLI) or Method 2 (Web Dashboard)! 🚀**
