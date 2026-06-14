# Mini ERP System

A simple MERN-based Mini ERP system with authentication, role-based access, product management, inventory tracking, and a dashboard.

## Project Structure

```text
root/
|
+-- backend/
|   +-- config/
|   +-- middleware/
|   +-- models/
|   +-- controllers/
|   +-- routes/
|   +-- services/
|   +-- utils/
|   +-- scripts/
|   +-- server.js
|
+-- frontend/
    +-- src/
        +-- api/
        +-- components/
        +-- pages/
        +-- layouts/
        +-- context/
        +-- routes/
        +-- App.jsx
```

## Installation

1. Install backend dependencies:

```bash
cd backend
npm install
```

2. Install frontend dependencies:

```bash
cd ../frontend
npm install
```

3. Update environment files if needed:

- `backend/.env`
- `frontend/.env`

4. Seed the database:

```bash
cd ../backend
npm run seed
```

5. Run the backend:

```bash
npm run dev
```

6. Run the frontend in a new terminal:

```bash
cd ../frontend
npm run dev
```

## Demo Credentials

- Admin: `admin@erp.local` / `password123`
- Sales User: `sales@erp.local` / `password123`
- Purchase User: `purchase@erp.local` / `password123`
- Manufacturing User: `manufacturing@erp.local` / `password123`
- Inventory Manager: `inventory@erp.local` / `password123`
- Business Owner: `owner@erp.local` / `password123`

