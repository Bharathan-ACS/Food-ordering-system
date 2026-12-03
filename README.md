# Gather & Grain — Food Order Management System

A full-stack food ordering application built with **React + Django REST Framework + MySQL**. SQLite is available as a zero-configuration local fallback.

## Features

### Customer
- Register and log in with JWT authentication
- Browse menu, search dishes and filter by category
- Add items to cart, change quantities and remove items
- Place orders using Cash on Delivery
- View order history and order status
- Update profile and delivery address

### Admin
- Separate role-protected admin dashboard
- Add, edit and delete food items
- Manage food categories through the Django admin
- View all orders and update order status
- Dashboard metrics: orders, revenue, customers and menu items
- View customer records through Django admin

## Project structure

```text
food-order-management/
├── backend/
│   ├── config/              # Django project settings
│   ├── api/                 # Models, serializers, views and API routes
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/                 # React application and styles
    ├── package.json
    └── vite.config.js
```

## Requirements
- Python 3.10+
- Node.js 18+
- MySQL 8+ (optional for local demo; SQLite is the default)

## Run locally (SQLite — easiest)

### 1. Backend

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate --run-syncdb
python manage.py createsuperuser
python manage.py seed_demo
python manage.py runserver
```

The API runs at `http://127.0.0.1:8000/api/` and Django admin at `http://127.0.0.1:8000/admin/`.

### 2. Frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### 3. Create an admin account

Use `createsuperuser` in the backend. Django superusers are recognised as administrators by the API. Sign in on the website using that username and password. Public registration always creates a customer account; customers cannot promote themselves to admin.

## Use MySQL

1. Create a database:

```sql
CREATE DATABASE food_order_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Copy `backend/.env.example` to `backend/.env` and set:

```env
DB_ENGINE=mysql
DB_NAME=food_order_db
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_HOST=127.0.0.1
DB_PORT=3306
```

3. Install dependencies, then run migrations:

```bash
pip install -r requirements.txt
python manage.py migrate --run-syncdb
python manage.py createsuperuser
python manage.py seed_demo
```

## Main API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register/` | Customer registration |
| POST | `/api/auth/token/` | Obtain JWT access and refresh tokens |
| POST | `/api/auth/token/refresh/` | Refresh access token |
| GET/PATCH | `/api/auth/me/` | Read/update current profile |
| GET | `/api/foods/` | List food items |
| POST/PATCH/DELETE | `/api/foods/` | Admin food CRUD |
| GET | `/api/categories/` | List categories |
| GET/POST/PATCH/DELETE | `/api/cart/` | Read and manage cart |
| POST | `/api/checkout/` | Place COD order |
| GET | `/api/orders/` | Customer order history (admin sees all) |
| GET/PATCH | `/api/admin/orders/` | Admin order management |
| GET | `/api/admin/orders/stats/` | Admin dashboard metrics |
| GET/POST | `/api/reviews/` | Food reviews |

## Notes / production hardening
- Set a strong `DJANGO_SECRET_KEY`, `DEBUG=False`, and production `ALLOWED_HOSTS` before deployment.
- Configure HTTPS, secure cookies, CORS and database credentials for the target host.
- Add pagination/filtering and automated tests before production use.
- The current checkout is Cash on Delivery; no online payment gateway is integrated.
- Product images are supplied as URLs; file upload/storage can be added if required.
