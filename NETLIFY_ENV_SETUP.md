# 🚀 Netlify Environment Variables Setup

## ✅ What's Been Fixed

1. ✅ Node version updated to 20 in `netlify.toml`
2. ✅ Backend package.json engines updated to Node >=20
3. ✅ `.nvmrc` file created with Node 20
4. ✅ Database schema synced with Neon DB
5. ✅ Database seeded with initial data
6. ✅ All changes committed and pushed to GitHub

## 📋 Required Environment Variables for Netlify

Go to **Netlify Dashboard** → Your Site → **Site Settings** → **Environment Variables** → **Add a variable**

Add these variables **one by one**:

### 1. DATABASE_URL
```
postgresql://neondb_owner:npg_AxDW2eiBETq6@ep-delicate-fog-ahdlzzxp-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

### 2. NODE_ENV
```
production
```

### 3. PORT
```
8888
```

### 4. JWT_SECRET
```
super-secret-jwt-key-change-me-in-production-12345
```
⚠️ **Important**: Change this to a strong random string (20+ characters) for production!

### 5. JWT_EXPIRES_IN
```
7d
```

### 6. DEFAULT_ADMIN_USERNAME
```
admin
```

### 7. DEFAULT_ADMIN_PASSWORD
```
admin123
```
⚠️ **Important**: Change this from the default password!

### 8. FRONTEND_URL
```
https://your-site-name.netlify.app
```
⚠️ **Important**: Replace `your-site-name.netlify.app` with your actual Netlify URL after first deploy!

## 🚀 Deployment Steps

### Option A: Via Netlify Dashboard (Recommended)

1. Go to **https://app.netlify.com**
2. Click **"Add new site"** → **"Import an existing project"**
3. Connect your **GitHub** account
4. Select **`barbershop`** repository
5. Click **"Next"**
6. **Before clicking "Deploy site"**, click **"Show advanced"**
7. Add all 8 environment variables listed above
8. Click **"Deploy site"**
9. Wait for build to complete (2-5 minutes)
10. **After first deploy**, update `FRONTEND_URL` with your actual Netlify URL
11. Trigger a new deploy

### Option B: Via Netlify CLI (If site is already linked)

```powershell
netlify env:set DATABASE_URL "postgresql://neondb_owner:npg_AxDW2eiBETq6@ep-delicate-fog-ahdlzzxp-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
netlify env:set NODE_ENV "production"
netlify env:set PORT "8888"
netlify env:set JWT_SECRET "super-secret-jwt-key-change-me-in-production-12345"
netlify env:set JWT_EXPIRES_IN "7d"
netlify env:set DEFAULT_ADMIN_USERNAME "admin"
netlify env:set DEFAULT_ADMIN_PASSWORD "admin123"
netlify env:set FRONTEND_URL "https://your-site-name.netlify.app"
```

## ✅ Verification

After deployment, test these endpoints:

1. **Health Check**: `https://your-site.netlify.app/api/health`
   - Should return: `{"success": true, "message": "🟢 Server is healthy"}`

2. **Services**: `https://your-site.netlify.app/api/services`
   - Should return list of services

3. **Barbers**: `https://your-site.netlify.app/api/barbers`
   - Should return list of barbers

4. **Frontend**: `https://your-site.netlify.app`
   - Should load the React frontend

## 🔧 Build Configuration

Netlify will auto-detect from `netlify.toml`:
- **Build command**: `cd backend && npm install && npm run prisma:generate && npm run build && cd .. && npm install && npm run build`
- **Publish directory**: `dist`
- **Functions directory**: `netlify/functions`
- **Node version**: `20` (from `.nvmrc` and `netlify.toml`)

## 📝 Notes

- The database is already set up and seeded with:
  - Admin user: `admin` / `admin123`
  - 6 services
  - 3 barbers
  - 3 customers
  - Sample bookings

- All fixes have been pushed to GitHub, so Netlify will automatically use Node 20 on the next deploy.

- If you see any build errors, check the Netlify build logs for details.
