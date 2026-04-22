# Quick Start Guide

## Step 1: Start PostgreSQL

Make sure PostgreSQL is running on your machine.

## Step 2: Create Database

Open pgAdmin or psql and run:

```sql
CREATE DATABASE figureshop;
```

Then run the schema:

```sql
-- Connect to figureshop database first
\c figureshop

-- Run schema
\i database/schema.sql
```

Or copy-paste the contents of `database/schema.sql` into pgAdmin.

## Step 3: Start Backend

Open terminal in the `backend` folder:

```bash
cd backend
npm run dev
```

You should see:
```
╔════════════════════════════════════════════╗
║         FigureShop API Server              ║
║         Running on port 5000               ║
╚════════════════════════════════════════════╝
✓ Database connected successfully
```

## Step 4: Start Frontend

Open a NEW terminal in the `frontend` folder:

```bash
cd frontend
npm run dev
```

You should see:
```
VITE ready in XXX ms
Local: http://localhost:3000/
```

## Step 5: Login

Open your browser to `http://localhost:3000` and login:

- **Username**: `admin`
- **Password**: `admin123`

## Done!

You should now see the admin dashboard. Start by:
1. Adding stock items in "Stock Management"
2. Creating orders in "Orders"
3. Viewing statistics on the "Dashboard"
