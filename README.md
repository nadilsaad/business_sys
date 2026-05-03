# BiaShara Pro MERN Full Stack

This workspace contains a React frontend and a Node.js + MongoDB backend for the `BiaShara Pro` business dashboard.

## Structure

- `frontend/` - React + Vite application
- `backend/` - Express API with Mongoose models

## Setup

1. Install dependencies for backend and frontend:

   ```bash
   cd backend
   npm install
   cd ../frontend
   npm install
   ```

2. Configure MongoDB:

   - Copy `backend/.env.example` to `backend/.env`
   - Set `MONGO_URI` to your MongoDB connection string

3. Seed the database with sample data:

   ```bash
   cd backend
   npm run seed
   ```

4. Start the backend and frontend:

   - Backend:
     ```bash
     cd backend
     npm run dev
     ```

   - Frontend:
     ```bash
     cd frontend
     npm run dev
     ```

The frontend is configured to proxy `/api` requests to `http://localhost:5000`.

## Backend endpoints

- `GET /api/dashboard`
- `GET /api/sales`
- `POST /api/sales`
- `GET /api/expenses`
- `POST /api/expenses`
- `GET /api/stock`
- `POST /api/stock`
- `PATCH /api/stock/:id`
- `GET /api/debtors`
- `POST /api/debtors`

## Notes

- The React app uses the same UI styling from  original HTML file (Biashara_pro) .
- The backend uses MongoDB to persist sales, expenses, stock, and debtor records.
- Run `npm run seed` from `backend` to load example data.
