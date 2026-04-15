# Tutorial Guide

This project is meant to be read in layers.

## Read Order

### Backend first

1. `backend/app/main.py`
   This is the application entry point. It creates the FastAPI app, adds CORS, and mounts the API router.
2. `backend/app/api/routes`
   These are the HTTP endpoints. Read `auth.py`, then `products.py`, then `stock.py`.
3. `backend/app/services`
   This is where the business logic lives. The routes stay thin on purpose.
4. `backend/app/models`
   These are the SQLAlchemy ORM tables and relationships.
5. `backend/app/schemas`
   These are the Pydantic input/output contracts for the API.
6. `backend/alembic`
   This shows how schema changes are tracked through migrations.

### Frontend second

1. `frontend/src/App.tsx`
   This shows route layout and the difference between public and protected screens.
2. `frontend/src/hooks/useAuth.tsx`
   This holds auth session state, local storage persistence, and bootstrapping from `/auth/me`.
3. `frontend/src/api`
   This is the fetch client and typed endpoint layer.
4. `frontend/src/features`
   Each page lives in a feature folder and combines data fetching, mutation, and UI.
5. `frontend/src/components`
   Shared layout and UI building blocks live here.

## Typical Patterns Used

### Backend patterns

- `routes -> services -> models`
- Pydantic request and response schemas
- JWT auth with a `Bearer` token
- One database session per request
- Alembic migrations instead of `create_all()` in production

### Frontend patterns

- React Router for page structure
- Auth context for login state
- React Query for server state
- React Hook Form + Zod for form validation
- Small reusable UI components over a giant framework

## Why Stock Quantity Uses Movements

The project stores quantity on the product for fast reading, but it also records a `stock_movements` row for every change.

That gives you:

- a fast current quantity
- a historical audit trail
- a place to attach notes and unit cost

This is much closer to a real inventory app than only storing a single number on the product.

## Good Exercises After You Understand The Base Project

1. Add product deletion with a confirmation flow.
2. Add a dedicated product details page.
3. Add role-based permissions for staff users.
4. Add backend tests with `pytest` and FastAPI `TestClient`.
5. Add frontend table filters and search.
6. Add sales and purchase order tables.
7. Replace the local auth context with refresh tokens and secure cookies.

## Suggested “Study By Editing” Tasks

### Easy

- Add a `brand` field to products.
- Add supplier website URLs.
- Add a “notes” field to products.

### Medium

- Add pagination to product and supplier listing endpoints.
- Add a KPI for estimated profit value.
- Add category filters in the product list.

### Hard

- Introduce database transactions around multi-step operations.
- Add test coverage for stock adjustment rules.
- Split the frontend API layer into per-feature hooks.
