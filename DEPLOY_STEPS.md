# 🚀 Deploy Your Barbershop App - Step by Step

## ✅ Pre-Deployment Checklist

- [x] Code pushed to GitHub
- [x] Netlify configuration files ready
- [x] Build tested locally
- [ ] Netlify account ready
- [ ] Environment variables prepared

## 🎯 Deployment Steps

### Step 1: Open Netlify Dashboard
👉 **Go to**: https://app.netlify.com

### Step 2: Import Repository
1. Click **"Add new site"** (top right corner)
2. Click **"Import an existing project"**
3. Click **"Deploy with GitHub"** (or your Git provider)
4. **Authorize Netlify** if prompted
5. Find **`barbershop`** in the repository list
6. Click on **`barbershop`** repository
7. Click **"Next"**

### Step 3: Configure Build (Auto-detected)
Netlify will auto-detect from `netlify.toml`:
- ✅ Build command: `cd backend && npm install && npm run prisma:generate && npm run build && cd .. && npm install && npm run build`
- ✅ Publish directory: `dist`
- ✅ Functions directory: `netlify/functions`

**If you need to edit**: Click **"Show advanced"** before deploying.

### Step 4: Set Environment Variables ⚠️ CRITICAL

**BEFORE clicking "Deploy site"**, click **"Show advanced"** → **"New variable"**

Add these **8 variables** one by one:

#### Variable 1: DATABASE_URL
- **Key**: `DATABASE_URL`
- **Value**: `postgresql://postgres:password@localhost:5432/barbershop_db`
- *(You'll update this with Neon DB connection string later)*

#### Variable 2: NODE_ENV
- **Key**: `NODE_ENV`
- **Value**: `production`

#### Variable 3: PORT
- **Key**: `PORT`
- **Value**: `8888`

#### Variable 4: JWT_SECRET
- **Key**: `JWT_SECRET`
- **Value**: `super-secret-jwt-key-change-me-in-production-12345`
- ⚠️ *Change this to a strong random string for production!*

#### Variable 5: JWT_EXPIRES_IN
- **Key**: `JWT_EXPIRES_IN`
- **Value**: `7d`

#### Variable 6: DEFAULT_ADMIN_USERNAME
- **Key**: `DEFAULT_ADMIN_USERNAME`
- **Value**: `admin`

#### Variable 7: DEFAULT_ADMIN_PASSWORD
- **Key**: `DEFAULT_ADMIN_PASSWORD`
- **Value**: `admin123`
- ⚠️ *Change this for production!*

#### Variable 8: FRONTEND_URL
- **Key**: `FRONTEND_URL`
- **Value**: `https://your-site-name.netlify.app`
- *(You'll update this after first deploy with your actual URL)*

### Step 5: Deploy! 🚀
1. Click **"Deploy site"** button
2. **Wait** for build to complete (2-5 minutes)
3. Watch the build logs - they'll show progress

### Step 6: After Deployment

#### 6.1 Get Your Site URL
- After build completes, you'll see your site URL
- Example: `https://random-name-123456.netlify.app`
- **Copy this URL!**

#### 6.2 Update FRONTEND_URL
1. Go to **Site Settings** → **Environment Variables**
2. Find `FRONTEND_URL`
3. Click **Edit**
4. Replace `https://your-site-name.netlify.app` with your **actual URL**
5. Click **Save**
6. **Trigger new deploy** (or wait for auto-deploy)

#### 6.3 Set Up Neon DB (Recommended)
1. Go to https://console.neon.tech
2. **Sign up/Login** if needed
3. Click **"Create Project"**
4. Choose project name and region
5. Click **"Create Project"**
6. Click **"Connection Details"**
7. **Copy the connection string**
   - Format: `postgresql://user:pass@host.neon.tech/db?sslmode=require`
8. In Netlify: **Site Settings** → **Environment Variables**
9. Edit `DATABASE_URL` → Paste your Neon connection string
10. Click **Save**
11. **Trigger new deploy**

#### 6.4 Test Your Site
- Visit: `https://your-site.netlify.app/api/health`
  - Should return: `{"success": true, "message": "🟢 Server is healthy"}`
- Visit: `https://your-site.netlify.app`
  - Frontend should load
  - Check browser console for errors

## 🎉 Success!

Your barbershop app is now live!

## 🔧 Troubleshooting

### Build Fails?
- Check build logs in Netlify Dashboard
- Verify all 8 environment variables are set
- Ensure Node.js version is 18+ (already configured)

### Database Connection Errors?
- Verify `DATABASE_URL` is correct
- Ensure connection string includes `?sslmode=require`
- Check Neon DB project is active

### Function Errors?
- Check Netlify function logs
- Verify Prisma client is generated (happens during build)
- Check environment variables are set correctly

### CORS Errors?
- Update `FRONTEND_URL` with your actual Netlify URL
- Redeploy after updating

## 📞 Need Help?

- Check `DEPLOY_WEB_DASHBOARD.md` for detailed guide
- Check `NETLIFY_DEPLOYMENT.md` for complete documentation
- Check Netlify build logs for specific errors

---

**Ready? Go to https://app.netlify.com and start deploying! 🚀**
