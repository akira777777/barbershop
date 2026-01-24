# 🚀 Netlify Deployment Guide with Neon DB

This guide will help you deploy your barbershop application to Netlify with Neon DB as your PostgreSQL database.

## Prerequisites

1. **Neon DB Account**: Sign up at [https://neon.tech](https://neon.tech)
2. **Netlify Account**: Sign up at [https://netlify.com](https://netlify.com)
3. **GitHub/GitLab/Bitbucket**: Your code should be in a Git repository

## Step 1: Set Up Neon DB

### 1.1 Create a Neon Database

1. Go to [Neon Console](https://console.neon.tech/)
2. Click "Create Project"
3. Choose a project name and region
4. Click "Create Project"

### 1.2 Get Your Connection String

1. In your Neon project dashboard, click on "Connection Details"
2. Copy the connection string (it looks like: `postgresql://user:password@hostname.neon.tech/dbname?sslmode=require`)
3. **Important**: Make sure to include `?sslmode=require` at the end

### 1.3 Run Database Migrations

In your local environment, update your `.env` file with the Neon connection string:

```bash
cd backend
```

Update `backend/.env`:
```env
DATABASE_URL="your-neon-connection-string-here"
```

Run Prisma migrations:
```bash
npm run prisma:generate
npm run prisma:migrate deploy
npm run seed
```

## Step 2: Configure Netlify

### 2.1 Install Netlify CLI (Optional)

```bash
npm install -g netlify-cli
```

### 2.2 Connect Your Repository to Netlify

1. Go to [Netlify Dashboard](https://app.netlify.com/)
2. Click "Add new site" → "Import an existing project"
3. Connect your Git provider (GitHub/GitLab/Bitbucket)
4. Select your repository

### 2.3 Configure Build Settings

Netlify will auto-detect settings from `netlify.toml`, but verify:

- **Build command**: `npm run build`
- **Publish directory**: `dist`
- **Functions directory**: `netlify/functions`

### 2.4 Set Environment Variables

In Netlify Dashboard → Site Settings → Environment Variables, add:

#### Required Variables:

```env
# Database (Neon DB connection string)
DATABASE_URL=postgresql://user:password@hostname.neon.tech/dbname?sslmode=require

# Server Configuration
NODE_ENV=production
PORT=8888

# Security (CHANGE THESE!)
JWT_SECRET=your-super-secret-jwt-key-minimum-20-characters-long
JWT_EXPIRES_IN=7d

# Admin Credentials
DEFAULT_ADMIN_USERNAME=admin
DEFAULT_ADMIN_PASSWORD=your-secure-admin-password-here

# Frontend URL (your Netlify site URL)
FRONTEND_URL=https://your-site-name.netlify.app
```

#### Optional Variables:

```env
# Telegram Bot (if using)
TELEGRAM_BOT_TOKEN=your-telegram-bot-token
TELEGRAM_CHAT_ID=your-telegram-chat-id

# Email Notifications (if using)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Gemini AI (if using)
GEMINI_API_KEY=your_gemini_api_key_here

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Important**: 
- Replace `your-site-name.netlify.app` with your actual Netlify site URL
- Use a strong, random `JWT_SECRET` (at least 20 characters)
- Never commit `.env` files to Git

## Step 3: Build Configuration

### 3.1 Install Dependencies

The `netlify.toml` file is already configured. Make sure your `package.json` includes:

```json
{
  "scripts": {
    "build": "vite build"
  }
}
```

### 3.2 Build Functions

Netlify will automatically build your functions from `netlify/functions/server.ts`. The function wraps your Express app using `serverless-http`.

## Step 4: Deploy

### 4.1 Deploy via Git (Recommended)

1. Push your changes to your Git repository
2. Netlify will automatically build and deploy
3. Check the deploy logs in Netlify Dashboard

### 4.2 Deploy via CLI

```bash
# Login to Netlify
netlify login

# Initialize (first time only)
netlify init

# Deploy
netlify deploy --prod
```

## Step 5: Post-Deployment

### 5.1 Verify Database Connection

1. Go to your Netlify site: `https://your-site.netlify.app/api/health`
2. Should return: `{"success": true, "message": "🟢 Server is healthy"}`

### 5.2 Run Database Migrations (if needed)

If you need to run migrations after deployment, use Netlify CLI:

```bash
netlify functions:invoke server --data '{"path":"/api/health","httpMethod":"GET"}'
```

Or use Neon Console's SQL editor to run migrations manually.

### 5.3 Test Your API

Test endpoints:
- `GET /api/health` - Health check
- `GET /api/services` - List services
- `GET /api/barbers` - List barbers
- `POST /api/bookings` - Create booking

## Troubleshooting

### Database Connection Issues

**Problem**: `Database connection failed`

**Solutions**:
1. Verify `DATABASE_URL` is set correctly in Netlify environment variables
2. Ensure connection string includes `?sslmode=require`
3. Check Neon DB dashboard to ensure database is active
4. Verify IP allowlist in Neon (if enabled)

### Function Timeout

**Problem**: Functions timeout after 10 seconds

**Solutions**:
1. Optimize database queries
2. Use connection pooling (Prisma handles this automatically)
3. Consider upgrading Netlify plan for longer timeouts

### CORS Errors

**Problem**: CORS errors in browser console

**Solutions**:
1. Verify `FRONTEND_URL` matches your Netlify site URL
2. Check `netlify.toml` redirects configuration
3. Ensure CORS headers are set correctly in `backend/src/app.ts`

### Build Failures

**Problem**: Build fails during deployment

**Solutions**:
1. Check build logs in Netlify Dashboard
2. Ensure all dependencies are in `package.json`
3. Verify Node.js version (should be 18+)
4. Check for TypeScript compilation errors

## Debugging

### View Function Logs

```bash
netlify functions:log
```

### Test Functions Locally

```bash
netlify dev
```

This starts a local development server that mimics Netlify Functions.

### Check Environment Variables

In Netlify Dashboard → Site Settings → Environment Variables, verify all variables are set correctly.

## Security Checklist

- [ ] `JWT_SECRET` is strong and random (20+ characters)
- [ ] `DEFAULT_ADMIN_PASSWORD` is changed from default
- [ ] `DATABASE_URL` contains real credentials (not example values)
- [ ] `.env` files are in `.gitignore`
- [ ] No secrets in `netlify.toml` or code files
- [ ] CORS is configured correctly
- [ ] Rate limiting is enabled

## Next Steps

1. Set up custom domain (optional)
2. Configure SSL (automatic with Netlify)
3. Set up monitoring and alerts
4. Configure backup strategy for Neon DB
5. Set up CI/CD pipeline for automated deployments

## Support

- **Netlify Docs**: https://docs.netlify.com/
- **Neon Docs**: https://neon.tech/docs/
- **Prisma Docs**: https://www.prisma.io/docs/

---

**Happy Deploying! 🎉**
