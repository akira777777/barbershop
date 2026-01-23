# 🗄️ Database Connection Guide

**PostgreSQL Port:** `localhost:5432`  
**Database Name:** `barbershop_db`  
**Username:** `postgres`  
**Password:** `password` (check your `.env` file)

---

## ✅ Quick Connection Check

### 1. Check if PostgreSQL is Running

**Windows:**
```powershell
# Check PostgreSQL service status
Get-Service -Name postgresql*

# Or check in Services
services.msc
# Look for "postgresql-x64-XX" service
```

**Start PostgreSQL if not running:**
```powershell
# Start PostgreSQL service
Start-Service postgresql-x64-15  # Adjust version number
```

### 2. Test Database Connection

**Option A: Using psql (Command Line)**
```bash
psql -U postgres -h localhost -p 5432 -d barbershop_db
# Enter password when prompted
```

**Option B: Using pgAdmin**
1. Open pgAdmin from Start Menu
2. Connect to server `localhost:5432`
3. Check if database `barbershop_db` exists

**Option C: Test from Backend**
```bash
cd backend
npm run dev
# Should show: "✅ Database connected successfully"
```

---

## 🔧 Troubleshooting

### Issue: "Cannot connect to database"

**Check 1: PostgreSQL Service**
```powershell
# Check if service is running
Get-Service postgresql*

# If stopped, start it:
Start-Service postgresql-x64-15
```

**Check 2: Database Exists**
```bash
# Connect to PostgreSQL
psql -U postgres

# List databases
\l

# If barbershop_db doesn't exist, create it:
CREATE DATABASE barbershop_db;
```

**Check 3: Password**
- Verify password in `backend/.env` matches your PostgreSQL password
- Default in `.env` is `password`
- If your PostgreSQL password is different, update `.env`:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/barbershop_db"
```

**Check 4: Port**
- Default PostgreSQL port is `5432`
- Verify it's not blocked by firewall
- Check if another service is using port 5432

---

## 📋 Setup Checklist

- [ ] PostgreSQL installed
- [ ] PostgreSQL service running
- [ ] Database `barbershop_db` created
- [ ] `.env` file has correct `DATABASE_URL`
- [ ] Password matches PostgreSQL password
- [ ] Can connect via `psql` or `pgAdmin`
- [ ] Backend can connect (run `npm run dev`)

---

## 🚀 Quick Setup Commands

```bash
# 1. Create database (if not exists)
psql -U postgres
CREATE DATABASE barbershop_db;
\q

# 2. Push schema to database
cd backend
npx prisma db push

# 3. Seed database
npm run seed

# 4. Start server (will test connection)
npm run dev
```

---

## 📊 Verify Connection

When backend starts successfully, you should see:

```
✅ Database connected successfully
🚀 Server running on: http://localhost:3000
📊 Environment: development
🗄️  Database: Connected to PostgreSQL
```

If you see `❌ Database connection failed`, check the troubleshooting steps above.

---

**Current Configuration:**
- Host: `localhost`
- Port: `5432`
- Database: `barbershop_db`
- User: `postgres`
- Password: `password` (verify in `.env`)
