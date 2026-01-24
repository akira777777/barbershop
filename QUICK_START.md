# ⚡ Quick Start - Deploy in 5 Steps

## 🚀 Deploy Your Barbershop App Now

### Step 1: Open Netlify
👉 **https://app.netlify.com**

### Step 2: Import Repository
- Click **"Add new site"** → **"Import an existing project"**
- Choose **GitHub** → Select **`barbershop`** repository

### Step 3: Set Environment Variables
Click **"Show advanced"** → **"New variable"** → Add these 8:

```
DATABASE_URL=postgresql://postgres:password@localhost:5432/barbershop_db
NODE_ENV=production
PORT=8888
JWT_SECRET=super-secret-jwt-key-change-me-in-production-12345
JWT_EXPIRES_IN=7d
DEFAULT_ADMIN_USERNAME=admin
DEFAULT_ADMIN_PASSWORD=admin123
FRONTEND_URL=https://your-site-name.netlify.app
```

### Step 4: Deploy
Click **"Deploy site"** → Wait 2-5 minutes

### Step 5: After Deploy
1. Copy your site URL (e.g., `https://xyz-123.netlify.app`)
2. Update `FRONTEND_URL` in Netlify Settings → Environment Variables
3. Set up Neon DB → Update `DATABASE_URL`
4. Test: `https://your-site.netlify.app/api/health`

## ✅ Done!

**Need details?** See `DEPLOY_STEPS.md`
