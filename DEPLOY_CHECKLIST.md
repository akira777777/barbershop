# 🚀 Deployment Checklist

## Step 1: Set Up Neon DB (REQUIRED)

### 1.1 Create Neon Database
- [ ] Go to https://console.neon.tech
- [ ] Sign up/Login
- [ ] Click "Create Project"
- [ ] Choose project name and region
- [ ] Click "Create Project"

### 1.2 Get Connection String
- [ ] In project dashboard, click "Connection Details"
- [ ] Copy the connection string (format: `postgresql://user:pass@host.neon.tech/db?sslmode=require`)
- [ ] **IMPORTANT**: Make sure it includes `?sslmode=require` at the end

### 1.3 Update Local .env
- [ ] Edit `backend/.env` file
- [ ] Add your Neon connection string to `DATABASE_URL`
- [ ] Save the file

### 1.4 Run Migrations Locally
```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate deploy
npm run seed
```

### 1.5 Test Database Connection
```bash
npm run dev
```
- [ ] Visit http://localhost:3000/api/health
- [ ] Should return: `{"success": true, "message": "🟢 Server is healthy"}`

---

## Step 2: Prepare for Netlify Deployment

### 2.1 Install Netlify CLI (Optional but Recommended)
```bash
npm install -g netlify-cli
```

### 2.2 Test Build Locally
```bash
# From project root
npm install
npm run build
```
- [ ] Build completes without errors
- [ ] `dist` folder is created

### 2.3 Commit Changes to Git
```bash
git add .
git commit -m "Prepare for Netlify deployment with Neon DB"
git push
```

---

## Step 3: Deploy to Netlify

### 3.1 Connect Repository
- [ ] Go to https://app.netlify.com
- [ ] Click "Add new site" → "Import an existing project"
- [ ] Connect your Git provider (GitHub/GitLab/Bitbucket)
- [ ] Select your `barbershop` repository

### 3.2 Configure Build Settings
Netlify should auto-detect from `netlify.toml`, but verify:
- [ ] **Build command**: `cd backend && npm install && npm run prisma:generate && npm run build && cd .. && npm install && npm run build`
- [ ] **Publish directory**: `dist`
- [ ] **Functions directory**: `netlify/functions`

### 3.3 Set Environment Variables
In Netlify Dashboard → Site Settings → Environment Variables, add:

#### REQUIRED Variables:
```env
DATABASE_URL=postgresql://user:password@hostname.neon.tech/dbname?sslmode=require
NODE_ENV=production
PORT=8888
JWT_SECRET=your-super-secret-jwt-key-minimum-20-characters-long-change-this
JWT_EXPIRES_IN=7d
DEFAULT_ADMIN_USERNAME=admin
DEFAULT_ADMIN_PASSWORD=your-secure-admin-password-here-change-this
FRONTEND_URL=https://your-site-name.netlify.app
```

**⚠️ IMPORTANT**: 
- Replace `your-site-name.netlify.app` with your actual Netlify site URL (you'll get this after first deploy)
- Use a STRONG random `JWT_SECRET` (at least 20 characters)
- Change `DEFAULT_ADMIN_PASSWORD` from default

#### OPTIONAL Variables (add if needed):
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

### 3.4 Deploy
- [ ] Click "Deploy site" (or push to trigger auto-deploy)
- [ ] Wait for build to complete
- [ ] Check build logs for errors

---

## Step 4: Post-Deployment Verification

### 4.1 Test API Endpoints
- [ ] Visit `https://your-site.netlify.app/api/health`
- [ ] Should return: `{"success": true, "message": "🟢 Server is healthy"}`
- [ ] Visit `https://your-site.netlify.app/api/services`
- [ ] Should return list of services

### 4.2 Test Frontend
- [ ] Visit `https://your-site.netlify.app`
- [ ] Frontend loads correctly
- [ ] Can navigate between pages
- [ ] API calls work (check browser console)

### 4.3 Update FRONTEND_URL (if needed)
- [ ] If you got a different Netlify URL, update `FRONTEND_URL` environment variable
- [ ] Redeploy or trigger new deploy

### 4.4 Test Database Operations
- [ ] Try creating a booking
- [ ] Check admin dashboard (if accessible)
- [ ] Verify data is saved to Neon DB

---

## Step 5: Troubleshooting

### Database Connection Issues
- [ ] Verify `DATABASE_URL` is correct in Netlify environment variables
- [ ] Check connection string includes `?sslmode=require`
- [ ] Verify Neon DB project is active
- [ ] Check Netlify function logs for errors

### Build Failures
- [ ] Check Netlify build logs
- [ ] Verify all dependencies are in `package.json`
- [ ] Ensure Node.js version is 18+
- [ ] Check for TypeScript compilation errors

### CORS Errors
- [ ] Verify `FRONTEND_URL` matches your Netlify site URL
- [ ] Check `netlify.toml` redirects configuration
- [ ] Verify CORS headers in `backend/src/app.ts`

### Function Timeout
- [ ] Check Netlify function logs
- [ ] Optimize database queries
- [ ] Consider upgrading Netlify plan

---

## ✅ Deployment Complete!

Once all checks pass:
- [ ] Site is live and accessible
- [ ] API endpoints respond correctly
- [ ] Database operations work
- [ ] Frontend communicates with backend

**Congratulations! Your barbershop app is now live on Netlify! 🎉**
