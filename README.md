# EmployeeHub: Auth + Employee CRUD (Full Stack)


A secure employee management web app that merges   CRUD Employee Management System and  Authentication System . Users register and log in, and only authenticated users can view and manage employee records.

- Live demo: https://auth-employee-crud.vercel.app/
- Repository: https://github.com/ArnabM10/Auth_Employee_CRUD
- API health check: https://employeehub-api-xld3.onrender.com/api/health

The API runs on a free Render instance that sleeps after a period of inactivity. The first request after idle can take up to a minute. Open the health check link first to wake it.

## Features

Authentication

- Registration with username, email and password, with duplicate detection (`409`)
- Passwords hashed with bcryptjs (12 salt rounds)
- Login with `401` on invalid credentials
- JWT stored in an HttpOnly cookie; a Bearer header is also accepted for API clients
- Auth middleware protecting all employee routes
- Logout clears the cookie; the session is restored on page load through `GET /api/auth/me`

Employee management

- Create, read, update and delete employee records (name, department, role, salary, join date)
- Server-side search across name, department and role
- Server-side sorting on any column
- Department filter
- Department and role dropdowns with preset values and a custom option
- Client and server validation on every field
- Delete confirmation dialog
- Loading, empty and error states

Interface

- Light and GitHub-style dark themes with a toggle, saved per browser
- Responsive layout: the table becomes a card list on tablets and phones
- Show/hide control on password fields

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | React, Vite, React Router, CSS variables |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Auth | bcryptjs, jsonwebtoken, cookie-parser |
| Testing | Postman |
| Hosting | Vercel (frontend), Render (API), MongoDB Atlas (database) |

## Project structure

```
.
├── backend/
│   ├── server.js
│   └── src/
│       ├── app.js
│       ├── config/db.js
│       ├── middleware/          asyncHandler, errorHandler
│       ├── auth/                model, validators, controller, middleware, routes
│       └── employees/           model, validators, controller, routes
├── frontend/
│   ├── vite.config.js
│   ├── vercel.json
│   └── src/
│       ├── services/api.js
│       ├── context/             AuthContext, ThemeContext
│       ├── data/departments.js
│       ├── components/
│       └── pages/               Login, Register, Dashboard
├── docs/
│   ├── API.md
│   └── schema.md
└── postman/
    └── WeIntern_Week2_Auth_Employee_CRUD.postman_collection.json
```

## Running locally

Requirements: Node.js 20.19 or later, Git, and a MongoDB database (Atlas or local).

```bash
git clone https://github.com/ArnabM10/Auth_Employee_CRUD.git
cd Auth_Employee_CRUD
```

Backend:

```bash
cd backend
npm install
cp .env.example .env        # Windows PowerShell: copy .env.example .env
```

Set the values in `backend/.env`:

| Variable | Description |
|----------|-------------|
| `PORT` | API port, default `5000` |
| `NODE_ENV` | `development` or `production` |
| `MONGO_URI` | MongoDB connection string including the database name |
| `JWT_SECRET` | Random string of at least 16 characters |
| `CLIENT_ORIGIN` | Allowed frontend origin, `http://localhost:5173` locally |

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the API:

```bash
npm run dev
```

The API listens on `http://localhost:5000`. Check `http://localhost:5000/api/health`.

Frontend, in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The app is served at `http://localhost:5173`. In development, Vite proxies `/api` to `http://127.0.0.1:5000`, so no frontend configuration is needed.

Scripts:

| Location | Command | Description |
|----------|---------|-------------|
| backend | `npm run dev` | Start with nodemon |
| backend | `npm start` | Start for production |
| frontend | `npm run dev` | Vite dev server |
| frontend | `npm run build` | Production build to `frontend/dist` |
| frontend | `npm run preview` | Serve the production build locally |

## API

Full reference: [docs/API.md](docs/API.md). Database design: [docs/schema.md](docs/schema.md).

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Log in |
| POST | `/api/auth/logout` | No | Log out |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/employees` | Yes | List, with `search`, `sortBy`, `order` |
| POST | `/api/employees` | Yes | Create |
| PUT | `/api/employees/:id` | Yes | Update |
| DELETE | `/api/employees/:id` | Yes | Delete |

## Testing with Postman

1. Start the backend.
2. Import `postman/WeIntern_Week2_Auth_Employee_CRUD.postman_collection.json`.
3. Run the collection. The 15 requests run in order and each has assertions.

The collection covers registration (`201`), duplicate registration (`409`), invalid input (`400`), wrong password (`401`), login, protected GET, POST, PUT and DELETE, an invalid token (`401`), deleting a missing record (`404`), logout, and access after logout (`401`). Postman's cookie jar carries the session between requests. The collection's `baseUrl` variable points to `http://localhost:5000/api`; change it to test the deployed API.

## Deployment

| Component | Platform | Configuration |
|-----------|----------|---------------|
| Database | MongoDB Atlas | Network access allows the Render instance |
| API | Render web service | Root directory `backend`, build `npm install`, start `npm start` |
| Frontend | Vercel | Root directory `frontend`, Vite preset |

Environment variables on Render: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_ORIGIN` (the Vercel origin).

`frontend/vercel.json` rewrites `/api/*` to the Render service and sends all other paths to `index.html` for client-side routing. Because the browser only talks to the Vercel domain, the session cookie is first-party and `SameSite=Lax` works without further configuration.

Pushes to `main` redeploy both services.

## Security

- Passwords are stored only as bcrypt hashes. The hash field is excluded from queries by default and removed from JSON output.
- The JWT lives in an HttpOnly, `SameSite=Lax` cookie, marked `Secure` in production, and expires after 24 hours.
- Secrets are read from environment variables. `.env` is git-ignored and only `.env.example` is committed. The server will not start without a sufficiently long `JWT_SECRET`.
- CORS is restricted to `CLIENT_ORIGIN` with credentials enabled.
- Auth inputs must be strings, which rejects NoSQL operator payloads. Search text is regex-escaped, sort fields are whitelisted, and request bodies are capped at 10 KB.
- Login returns the same message for an unknown email and a wrong password, and compares against a dummy hash when the user does not exist to reduce timing differences.
- Authorization is enforced by the API middleware. The frontend route guard only controls navigation.

Known limitations: no rate limiting, no refresh tokens or server-side token revocation (logout removes the cookie only), no pagination, and no role-based access control.

## Demo checklist

- Register with invalid data and check the inline errors
- Register a valid account and land on the dashboard
- Register the same email again and check the `409` message
- Log in with a wrong password and check the `401` message
- Open the dashboard while logged out and confirm the redirect to login
- Add an employee using the dropdowns, then edit it, then delete it
- Search, sort and filter the list
- Switch themes and toggle password visibility
- Resize to a phone width and check the card layout
- Run the Postman collection and confirm all tests pass

## Author

Arnab Manna
