# Food Delivery MERN Application

A MERN food delivery application for browsing restaurants, ordering food and role-based restaurant, delivery and administration workflows.

## Features

- Customer registration and login
- JWT authentication and role-based access
- Restaurant and menu discovery
- Search and category filtering
- Persistent cart using local storage
- COD and mock online-payment checkout
- Customer order history
- Restaurant owner menu and order management
- Delivery partner assigned-order management
- Admin user, restaurant, order and statistics views
- Password reset through email/phone and OTP with Twilio or development-console demo mode

## Technology Stack

- React and React Router
- Axios
- Vite
- Node.js and Express
- MongoDB and Mongoose
- bcryptjs
- JSON Web Tokens
- CORS and Helmet

## Project Structure

```text
client/   React frontend
server/   Node.js and Express backend
```

## Local Setup

### 1. Install dependencies

```powershell
cd client
npm install

cd ../server
npm install
```

### 2. Configure environment variables

Create `server/.env` using `server/.env.example` as a placeholder.

Create `client/.env` using `client/.env.example` if a backend URL other than `http://localhost:5000/api` is needed.

Never commit real secrets or database credentials.

### 3. Seed demo data

```powershell
cd server
npm run seed
```

The seed script creates or updates only known demo accounts and creates missing seeded restaurants/menu items. It does not delete existing data.

### 4. Start the application

```powershell
cd server
npm start
```

In a second terminal:

```powershell
cd client
npm run dev
```

Open the Vite URL displayed by the frontend server. The backend runs on `http://localhost:5000` by default.

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Customer | customer1@foodapp.com | Food@123 |
| Customer | customer2@foodapp.com | Food@123 |
| Restaurant Owner | restaurant@foodapp.com | Food@123 |
| Delivery Partner | delivery@foodapp.com | Food@123 |
| Admin | admin@foodapp.com | Admin@123 |

Demo credentials are test-only. Change or remove them before production use.

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET /api/restaurants`
- `GET /api/restaurants/menu/all`
- `GET /api/restaurants/:id/menu`
- `GET /api/restaurants/mine`
- `POST /api/restaurants`
- `PUT /api/restaurants/mine`
- `POST /api/restaurants/:id/menu`
- `PUT /api/restaurants/menu/:itemId`
- `DELETE /api/restaurants/menu/:itemId`
- `GET /api/restaurants/delivery-partners`
- `POST /api/orders`
- `GET /api/orders`
- `PUT /api/orders/:id/status`
- `GET /api/admin/users`
- `GET /api/admin/restaurants`
- `GET /api/admin/orders`
- `GET /api/admin/stats`
- `PUT /api/admin/users/:id/status`

Protected APIs require `Authorization: Bearer <JWT>`.

## Database Models

- `User`: account, role, phone and password-reset data
- `Restaurant`: restaurant details, owner and geolocation
- `MenuItem`: restaurant menu item details
- `Order`: customer, restaurant, item snapshots, totals and status

## Payment

Online payment is a mock demonstration only. No real payment transaction or payment-provider integration is implemented.

## Testing

Run the frontend build:

```powershell
cd client
npm run build
```

Run backend syntax checks:

```powershell
cd server
node --check server.js
node --check controllers/authController.js
node --check controllers/orderController.js
node --check controllers/restaurantController.js
```
