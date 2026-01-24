# 🔧 Quick Setup: Neon DB Connection

## Step 1: Get Neon DB Connection String

1. Go to [https://console.neon.tech](https://console.neon.tech)
2. Create a new project (or use existing)
3. Go to "Connection Details"
4. Copy the connection string (it should look like):
   ```
   postgresql://username:password@ep-xxxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

## Step 2: Update Local .env File

Edit `backend/.env`:

```env
DATABASE_URL="your-neon-connection-string-here"
NODE_ENV=development
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-minimum-20-characters-long
JWT_EXPIRES_IN=7d
DEFAULT_ADMIN_USERNAME=admin
DEFAULT_ADMIN_PASSWORD=admin123
FRONTEND_URL=http://localhost:5173
```

## Step 3: Run Migrations

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate deploy
npm run seed
```

## Step 4: Test Connection

```bash
npm run dev
```

Visit: http://localhost:3000/api/health

Should return: `{"success": true, "message": "🟢 Server is healthy"}`

## Step 5: For Netlify Deployment

Add `DATABASE_URL` to Netlify environment variables (see NETLIFY_DEPLOYMENT.md)
