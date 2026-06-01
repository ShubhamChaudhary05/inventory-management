# Inventory & Order Management System

A production-ready assessment project with a React frontend, FastAPI backend API, PostgreSQL database, and Docker Compose orchestration.

## Features

- Product CRUD with unique SKU validation.
- Customer create/list/detail/delete with unique email validation.
- Order create/list/detail/delete with automatic total calculation.
- Inventory is reduced when orders are created and restored when orders are cancelled.
- Dashboard summary for products, customers, orders, and low-stock products.
- Responsive React UI with form validation and clear success/error messages.
- Fully containerized frontend, backend, and PostgreSQL services.

## Tech Stack

- Frontend: React, Vite, JavaScript, lucide-react
- Backend: Python, FastAPI, SQLAlchemy
- Database: PostgreSQL
- Containers: Docker, Docker Compose

## Local Setup

1. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

2. Start the full stack:

   ```bash
   docker compose up --build
   ```

3. Open the app:

   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API docs: http://localhost:8000/docs

## API Endpoints

Products:

- `POST /products`
- `GET /products`
- `GET /products/{id}`
- `PUT /products/{id}`
- `DELETE /products/{id}`

Customers:

- `POST /customers`
- `GET /customers`
- `GET /customers/{id}`
- `DELETE /customers/{id}`

Orders:

- `POST /orders`
- `GET /orders`
- `GET /orders/{id}`
- `DELETE /orders/{id}`

Dashboard:

- `GET /dashboard`

Health:

- `GET /health`

## Environment Variables

Backend:

- `DATABASE_URL`
- `CORS_ORIGINS`

Frontend:

- `VITE_API_BASE_URL`

PostgreSQL:

- `POSTGRES_DB`
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`

## Deployment Notes

Backend options: Render, Railway, or Fly.io.

- Create a PostgreSQL database on the hosting platform.
- Set `DATABASE_URL` to the provider's PostgreSQL connection string.
- Set `CORS_ORIGINS` to the deployed frontend URL.
- Build from `backend/Dockerfile` or deploy the Python service with `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.

Frontend options: Vercel or Netlify.

- Set root/base directory to `frontend`.
- Build command: `npm run build`.
- Publish directory: `dist`.
- Set `VITE_API_BASE_URL` to the deployed backend API URL.

Docker Hub backend image:

```bash
docker build -t <dockerhub-user>/inventory-backend:latest ./backend
docker push <dockerhub-user>/inventory-backend:latest
```

## Submission Checklist

- GitHub repository link
- Docker Hub backend image link
- Live frontend deployment URL
- Live backend API URL
