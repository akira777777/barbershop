# ⚡ Quick Deploy Guide

## Prerequisites Check
- [ ] Neon DB account created
- [ ] Netlify account created
- [ ] Code pushed to Git repository

## Fast Track (5 Steps)

### 1. Get Neon DB Connection String
1. Go to https://console.neon.tech
2. Create project → Copy connection string
3. Format: `postgresql://user:pass@host.neon.tech/db?sslmode=require`

### 2. Update backend/.env
```env
DATABASE_URL="your-neon-connection-string-here"
NODE_ENV=development
PORT=3000
JWT_SECRET=super-secret-jwt-key-change-me-in-production-12345
JWT_EXPIRES_IN=7d
DEFAULT_ADMIN_USERNAME=admin
DEFAULT_ADMIN_PASSWORD=admin123
FRONTEND_URL=http://localhost:5173
```

### 3. Test Locally
```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate deploy
npm run seed
npm run dev
```
Visit: http://localhost:3000/api/health

### 4. Deploy to Netlify
1. Go to https://app.netlify.com
2. "Add new site" → Import from Git
3. Select repository
4. **Set Environment Variables** (Site Settings → Environment Variables):
   ```
   DATABASE_URL=your-neon-connection-string
   NODE_ENV=production
   PORT=8888
   JWT_SECRET=your-secret-key-min-20-chars
   JWT_EXPIRES_IN=7d
   DEFAULT_ADMIN_USERNAME=admin
   DEFAULT_ADMIN_PASSWORD=secure-password
   FRONTEND_URL=https://your-site.netlify.app
   ```
5. Click "Deploy site"

### 5. Verify
- Visit: `https://your-site.netlify.app/api/health`
- Should see: `{"success": true, "message": "🟢 Server is healthy"}`

## 🎉 Done!

For detailed instructions, see `NETLIFY_DEPLOYMENT.md` or `DEPLOY_CHECKLIST.md`
