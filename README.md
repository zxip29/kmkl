# FigureShop - Stock & Order Management System

A complete web application for managing figure shop inventory and orders with an admin dashboard.

## Tech Stack

- **Backend**: Node.js, Express, TypeScript, PostgreSQL
- **Frontend**: React, TypeScript, Vite
- **Authentication**: JWT-based
- **File Upload**: Multer

## Project Structure

```
FigureShop/
├── backend/                 # Backend API server
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Auth & upload middleware
│   │   ├── routes/         # API routes
│   │   └── server.ts       # Entry point
│   ├── uploads/            # Uploaded images
│   ├── .env                # Environment variables
│   └── package.json
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # React context (Auth)
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── types/          # TypeScript types
│   │   └── App.tsx
│   └── package.json
└── database/
    └── schema.sql          # Database schema
```

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Setup Instructions

### Step 1: Database Setup

1. Install PostgreSQL if not already installed
2. Create a new database:

```sql
CREATE DATABASE figureshop;
```

3. Run the schema file (without the user data):

```bash
psql -U postgres -d figureshop -f database/schema.sql
```

Or copy-paste the contents of `database/schema.sql` into your PostgreSQL client.

4. Create the admin user using the seed script:

```bash
cd backend
npx ts-node src/config/seed.ts
```

This creates the admin user with password `admin123`.

### Step 2: Backend Setup

1. Navigate to the backend folder:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file (copy from `.env.example`):

```bash
copy .env.example .env
```

4. Update the `.env` file with your database credentials:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=figureshop
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
```

5. Start the backend server:

```bash
# Development mode
npm run dev

# Or build and run production
npm run build
npm start
```

The API will be available at `http://localhost:5000`

### Step 3: Frontend Setup

1. Open a new terminal and navigate to the frontend folder:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Step 4: Login

Use the default admin credentials:

- **Username**: `admin`
- **Password**: `admin123`

**Important**: Change the default password in production!

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login with username/password |
| GET | `/api/auth/verify` | Verify JWT token |

### Stock Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stocks` | Get all stocks (with filters) |
| GET | `/api/stocks/:id` | Get stock by ID |
| GET | `/api/stocks/brands` | Get all brands |
| POST | `/api/stocks` | Create new stock (requires auth) |
| PUT | `/api/stocks/:id` | Update stock (requires auth) |
| DELETE | `/api/stocks/:id` | Delete stock (requires auth) |

### Order Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | Get all orders |
| GET | `/api/orders/:id` | Get order by ID |
| POST | `/api/orders` | Create new order (requires admin) |
| DELETE | `/api/orders/:id` | Delete order (requires admin) |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Get dashboard statistics |
| GET | `/api/dashboard/profit` | Get profit analytics |
| GET | `/api/dashboard/stock` | Get stock analytics |

## Features

### Stock Management
- Add, edit, delete stock items
- Upload product images
- Search and filter by name, brand, box type
- Low stock warnings
- Track buying and selling prices

### Order Management
- Create orders with multiple items
- Automatic stock deduction
- Customer information tracking
- Order history with date filters
- Profit calculation per order

### Dashboard
- Total stock count and value
- Total orders and profit
- Low stock alerts
- Recent orders list
- Profit analytics (daily/monthly/yearly)

### Authentication
- JWT-based authentication
- Admin-only write operations
- Protected routes

## Default Data

After running the seed script, you'll have:
- **Username**: `admin`
- **Password**: `admin123`

## Changing the Admin Password

To change the admin password:

1. Generate a new bcrypt hash:
```javascript
const bcrypt = require('bcrypt');
const hash = bcrypt.hashSync('your-new-password', 10);
console.log(hash);
```

2. Update the database:
```sql
UPDATE users SET password_hash = 'your-new-hash' WHERE username = 'admin';
```

## Troubleshooting

### Database Connection Error
- Verify PostgreSQL is running
- Check database credentials in `.env`
- Ensure the `figureshop` database exists

### Port Already in Use
- Change the `PORT` in backend `.env`
- Change the frontend port in `frontend/vite.config.ts`

### Image Upload Not Working
- Ensure the `uploads` folder exists
- Check file size limits in `.env`
- Verify file permissions

## Production Deployment

### Backend
1. Set `NODE_ENV=production`
2. Use a strong `JWT_SECRET`
3. Configure CORS for your frontend domain
4. Use a production PostgreSQL service (e.g., Railway, Supabase)

### Frontend
1. Build for production: `npm run build`
2. Deploy the `dist` folder to a static host (Vercel, Netlify)
3. Update API base URL in `src/services/api.ts`

## License

MIT
