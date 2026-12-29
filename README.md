# TaskDesk

Full-stack task manager with JWT authentication and role-based access control.

**Stack:** React (Vite), Node.js, Express, SQLite, bcrypt, JWT, Zod.

## Run locally (Node 22+)

```bash
# Terminal 1
cd server
npm install
cp .env.example .env    # set a long random JWT_SECRET
npm run migrate
npm run seed
npm run dev

# Terminal 2
cd client
npm install
npm run dev             # http://localhost:5173
```

Demo accounts (local only): `admin@example.com` / `Admin@12345`, `user@example.com` / `User@12345`.

Tests: `cd server && npm test`

## API

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/health | Public |
| POST | /api/auth/signup | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Logged in |
| GET, POST | /api/tasks | Logged in (own tasks) |
| PATCH, DELETE | /api/tasks/:id | Owner |
| GET | /api/admin/users | Admin |

Send the token as `Authorization: Bearer <token>`.

## Structure

- `server/src`: app, routes, middleware (auth, validation, errors)
- `server/migrations`: schema
- `server/scripts`: migrate and seed
- `server/tests`: API tests
- `client/src`: React single-page app
