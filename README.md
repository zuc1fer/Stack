# Stock Pilot

Stock Pilot is a tutorial-friendly stock management project built with:

- React + Vite + TypeScript
- FastAPI + SQLAlchemy + Pydantic
- PostgreSQL
- Docker Compose for local database and production-style deployment

The business flow is intentionally typical:

1. Register a business
2. Login as the business owner
3. Add suppliers
4. Add products with prices and reorder levels
5. Record stock movements
6. Read dashboard insights

The point is not the domain complexity. The point is learning a normal full-stack shape end to end.

## What You Learn

- How a React app is structured with routes, auth context, forms, data fetching, and reusable UI components
- How a FastAPI backend is structured with routers, services, models, schemas, auth, and migrations
- How a PostgreSQL-backed app is wired locally and deployed in containers
- How frontend and backend types and responsibilities line up in a realistic CRUD-style app

## Project Structure

```text
.
├── backend
│   ├── alembic
│   ├── app
│   │   ├── api
│   │   ├── core
│   │   ├── db
│   │   ├── models
│   │   ├── schemas
│   │   └── services
│   ├── Dockerfile
│   └── pyproject.toml
├── docs
│   └── tutorial-guide.md
├── frontend
│   ├── src
│   │   ├── api
│   │   ├── components
│   │   ├── features
│   │   ├── hooks
│   │   ├── lib
│   │   └── types
│   └── Dockerfile
├── infra
│   └── nginx
├── docker-compose.yml
└── docker-compose.prod.yml
```

## Prerequisites

- Python 3.11+
- Node.js 20+
- Docker Desktop

## Local Development Setup

### 1. Copy environment files

At the project root:

```powershell
Copy-Item .env.example .env
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

### 2. Start PostgreSQL and pgAdmin

From the project root:

```powershell
docker compose up -d
```

Services:

- PostgreSQL: `localhost:5433`
- pgAdmin: `http://localhost:5050`

Default pgAdmin login comes from `.env`:

- Email: `admin@example.com`
- Password: `admin123`

### 3. Set up the backend

From the project root:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
Set-Location backend
pip install -e .[dev]
alembic upgrade head
python -m app.db.seed
uvicorn app.main:app --reload
```

Backend URLs:

- API root: `http://localhost:8000`
- Swagger docs: `http://localhost:8000/docs`
- OpenAPI JSON: `http://localhost:8000/api/v1/openapi.json`

Demo login after seeding:

- Email: `owner@demoretail.dev`
- Password: `password123`

### 4. Set up the frontend

Open a second terminal from the project root:

```powershell
Set-Location frontend
npm install
npm run dev
```

Frontend URL:

- `http://localhost:5173`

## Typical Development Workflow

### Backend changes

```powershell
Set-Location backend
alembic revision --autogenerate -m "describe your change"
alembic upgrade head
uvicorn app.main:app --reload
```

### Frontend changes

```powershell
Set-Location frontend
npm run dev
```

## Production Deployment

This repo includes a simple production-style container setup:

- PostgreSQL container
- FastAPI container
- Nginx container serving the Vite build and proxying `/api` to FastAPI

### 1. Prepare environment values

Use real values for:

- `POSTGRES_PASSWORD` in root `.env`
- `SECRET_KEY` in `backend/.env`
- `CORS_ORIGINS` in `backend/.env`

Recommended production backend values:

```env
ENVIRONMENT=production
SECRET_KEY=replace-with-a-long-random-secret
CORS_ORIGINS=["https://your-domain.example"]
```

### 2. Build and run

From the project root:

```powershell
docker compose --env-file .env -f docker-compose.prod.yml up --build -d
```

That starts:

- PostgreSQL internally
- FastAPI on the internal Docker network
- Nginx on port `80`

### 3. Add TLS in front

For a real deployment, put one of these in front of the stack:

- Caddy
- Nginx with TLS
- A cloud load balancer / reverse proxy

## Learning Map

Read this next:

- [Tutorial guide](docs/tutorial-guide.md)

Best backend files to study first:

- `backend/app/main.py`
- `backend/app/api/routes/auth.py`
- `backend/app/services/inventory.py`
- `backend/app/models/product.py`
- `backend/app/schemas/product.py`

Best frontend files to study first:

- `frontend/src/App.tsx`
- `frontend/src/hooks/useAuth.tsx`
- `frontend/src/api/stockManagerApi.ts`
- `frontend/src/features/dashboard/DashboardPage.tsx`
- `frontend/src/features/products/ProductsPage.tsx`

## Notes

- The backend uses synchronous SQLAlchemy sessions because they are easier to learn first.
- Stock quantity is updated through stock movement records, which is a common accounting-friendly pattern.
- The frontend uses plain CSS on purpose so the structure stays visible.
- This project is a strong foundation for adding tests, roles/permissions, purchase orders, sales orders, and reporting.

## Troubleshooting

### PostgreSQL password authentication failed on `localhost:5432`

If you see a password error while using this project, you are often connecting to a different PostgreSQL server already installed on your machine.

This tutorial project now maps Docker PostgreSQL to `localhost:5433` by default so it can coexist with a local PostgreSQL service on `5432`.

If needed:

1. Make sure `backend/.env` uses:

```env
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5433/stock_manager
```

2. Start the project database:

```powershell
docker compose up -d
```

3. Then run:

```powershell
Set-Location backend
alembic upgrade head
python -m app.db.seed
```

If you want to use your own local PostgreSQL service instead of Docker, keep port `5432` and update `DATABASE_URL` with your real local username/password instead.
