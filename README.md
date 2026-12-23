# Store Rating App

A full-stack store rating platform built with React, Node.js/Express, PostgreSQL, JWT, and bcrypt.

## Features

- Role-based authentication for administrators, normal users, and store owners
- Administrator statistics and database-backed user/store filtering and sorting
- Normal-user signup, store search, and 1-5 star submission/modification
- Store-owner dashboard limited to the owner's assigned store
- Password updates for every authenticated role
- Parameterized SQL, server-side validation, JWT authorization, unique ratings and unique database indexes

## Project Structure

```text
frontend/
  src/pages/
  src/components/
  src/services/
backend/
  src/controllers/
  src/routes/
  src/services/
  src/middleware/
  src/validators/
  schema.sql
  migrations/
```

## Prerequisites

- Node.js 18+
- PostgreSQL 13+

## Database Setup

Create a PostgreSQL database, then execute the schema:

```bash
psql -U postgres -d store_rating_app -f backend/schema.sql
```

For an existing database, run:

```bash
psql -U postgres -d store_rating_app -f backend/migrations/001_challenge_v1_1.sql
```

The schema includes users, stores, ratings, foreign keys, duplicate-rating protection, email indexes, owner indexes, and an owner-per-store constraint.

## Environment Variables

Copy `backend/.env.example` to `backend/.env`. Use either the individual `DB_*` variables or `DATABASE_URL`.

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_rating_app
DB_USER=postgres
DB_PASSWORD=replace-me
JWT_SECRET=replace-with-a-long-random-secret
PORT=5000
```

For the frontend, copy `frontend/.env.example` to `frontend/.env` and set:

```env
VITE_API_URL=http://localhost:5000/api
```

Never commit `.env` files or credentials.

## Run Locally

Backend:

```bash
cd backend
npm install
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL displayed in the terminal.

## Initial Administrator

Create an administrator through the secure command-line seeder:

```bash
cd backend
npm run create-admin -- "Administrator Account" "admin@example.com" "AdminPass1!" "Administrator address"
```

The seeder validates all challenge constraints and hashes the password before writing to PostgreSQL.

## API Overview

- `POST /api/auth/register` - normal-user registration
- `POST /api/auth/login` - login for every role
- `PUT /api/users/password` - authenticated password update
- `GET /api/users/stats` - administrator statistics
- `GET /api/users` - administrator user listing, filters and sorting
- `POST /api/users` - administrator creates a user
- `GET /api/users/:id` - administrator user details
- `PUT /api/users/:id` - administrator updates a user
- `GET /api/stores` - normal-user store listing/search
- `POST /api/stores` - administrator creates a store
- `GET /api/stores/admin` - administrator store listing/filter/sort
- `GET /api/stores/:id` - administrator store details
- `PUT /api/stores/:id` - administrator updates a store
- `GET /api/stores/owner` - assigned-store owner dashboard
- `POST /api/ratings` - normal-user submit or modify a rating

Supported administrator query parameters include `name`, `email`, `address`, `role`, `sortBy`, and `sortOrder=asc|desc`. Store search uses `search`.

## Validation Rules

- Name: 20-60 characters
- Address: maximum 400 characters
- Password: 8-16 characters, at least one uppercase letter and one special character
- Email: standard email format and unique across accounts
- Rating: integer between 1 and 5
- One rating per user/store pair

Validation is enforced by the React forms and Express API.

## Testing

```bash
cd backend
npm start
curl http://localhost:5000/api/health

cd ../frontend
npm run build
npm run lint
```

Test registration/login, role redirects, admin CRUD-style flows, store search, submit/update ratings, password updates, owner isolation, filtering/sorting, and unauthorized API calls against a local PostgreSQL database.

## Deployment

- Deploy the PostgreSQL database and run `schema.sql` or the migration.
- Deploy `backend/` to a Node host and set `DB_*` or `DATABASE_URL`, `JWT_SECRET`, and `PORT`.
- Deploy `frontend/` to a static host, set `VITE_API_URL` to the public backend API URL, and configure SPA fallback routing.
