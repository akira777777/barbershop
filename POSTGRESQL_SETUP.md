# 🐘 PostgreSQL Setup Guide

**Status:** ❌ PostgreSQL Not Installed  
**Required:** PostgreSQL 15+ for this project

---

## 📥 Installation Options

### Option 1: Install via Winget (Recommended - Fastest)

```powershell
# Install PostgreSQL
winget install PostgreSQL.PostgreSQL

# After installation, restart your terminal/PowerShell
```

### Option 2: Download from Official Website

1. Go to: https://www.postgresql.org/download/windows/
2. Download PostgreSQL Installer
3. Run installer
4. **Important:** Remember the password you set for `postgres` user
5. Default port: `5432` (keep this)

---

## ⚙️ Post-Installation Setup

### Step 1: Verify Installation

```powershell
# Check if PostgreSQL is installed
psql --version

# Should show: psql (PostgreSQL) XX.X
```

### Step 2: Start PostgreSQL Service

```powershell
# Check service status
Get-Service -Name postgresql*

# Start service (replace XX with your version)
Start-Service postgresql-x64-15

# Or use Services GUI
services.msc
# Find "postgresql-x64-XX" and start it
```

### Step 3: Create Database

```powershell
# Connect to PostgreSQL (use password you set during installation)
psql -U postgres

# Create database
CREATE DATABASE barbershop_db;

# Verify it was created
\l

# Exit
\q
```

**OR** using pgAdmin (GUI):
1. Open pgAdmin from Start Menu
2. Connect to PostgreSQL server (localhost:5432)
3. Right-click "Databases" → Create → Database
4. Name: `barbershop_db`
5. Owner: `postgres`
6. Click Save

### Step 4: Update .env File

Update `backend/.env` with your PostgreSQL password:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/barbershop_db"
```

Replace `YOUR_PASSWORD` with the password you set during PostgreSQL installation.

---

## ✅ Verification Steps

### 1. Test Connection

```powershell
# Test connection
psql -U postgres -h localhost -p 5432 -d barbershop_db
# Enter password when prompted
# Should connect successfully
```

### 2. Setup Database Schema

```powershell
cd backend
npx prisma db push
```

### 3. Seed Database

```powershell
npm run seed
```

### 4. Start Backend

```powershell
npm run dev
```

You should see:
```
✅ Database connected successfully
🚀 Server running on: http://localhost:3000
```

---

## 🔧 Common Issues

### Issue: "psql is not recognized"

**Solution:**
- PostgreSQL is not installed or not in PATH
- Install PostgreSQL first (see above)
- Restart terminal after installation

### Issue: "Service not found"

**Solution:**
```powershell
# Find PostgreSQL service
Get-Service | Where-Object {$_.DisplayName -like "*PostgreSQL*"}

# Start it manually
Start-Service postgresql-x64-15  # Adjust version
```

### Issue: "Password authentication failed"

**Solution:**
- Check password in `backend/.env` matches PostgreSQL password
- Default `.env` has `password` - change if your PostgreSQL password is different

### Issue: "Database barbershop_db does not exist"

**Solution:**
```sql
-- Connect to PostgreSQL
psql -U postgres

-- Create database
CREATE DATABASE barbershop_db;

-- Exit
\q
```

---

## 📋 Quick Checklist

- [ ] PostgreSQL installed (via winget or installer)
- [ ] PostgreSQL service running
- [ ] Database `barbershop_db` created
- [ ] `.env` file updated with correct password
- [ ] Can connect via `psql` or `pgAdmin`
- [ ] Run `npx prisma db push` successfully
- [ ] Run `npm run seed` successfully
- [ ] Backend starts without database errors

---

## 🚀 Quick Start Commands

```powershell
# 1. Install PostgreSQL
winget install PostgreSQL.PostgreSQL

# 2. Restart terminal, then start service
Start-Service postgresql-x64-15

# 3. Create database
psql -U postgres
CREATE DATABASE barbershop_db;
\q

# 4. Update .env with your password
# Edit backend/.env and set DATABASE_URL

# 5. Setup database schema
cd backend
npx prisma db push
npm run seed

# 6. Start backend
npm run dev
```

---

**Need Help?**
- PostgreSQL Docs: https://www.postgresql.org/docs/
- Prisma Docs: https://www.prisma.io/docs
- Check `backend/README.md` for more details
