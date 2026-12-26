# API Reference

Base URL: `http://localhost:5000/api`

All requests and responses use JSON. Request bodies are limited to 10 KB.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | No | Create an account and start a session |
| POST | `/auth/login` | No | Start a session |
| POST | `/auth/logout` | No | End the session |
| GET | `/auth/me` | Yes | Return the current user |
| GET | `/employees` | Yes | List employees (search, sort) |
| POST | `/employees` | Yes | Create an employee |
| PUT | `/employees/:id` | Yes | Update an employee |
| DELETE | `/employees/:id` | Yes | Delete an employee |

## Authentication

Register and login issue a JWT (HS256, `sub` = user id, expires in 24 hours) and set it in the `token` cookie:

```
HttpOnly; SameSite=Lax; Max-Age=86400; Secure (production only)
```

Protected routes read the token from the `Authorization: Bearer <jwt>` header if present, otherwise from the `token` cookie. A missing, malformed or expired token, or a token for a deleted user, returns `401`.

Logout clears the cookie. Tokens are stateless and are not revoked server-side, so a copied token stays valid until it expires.

## Errors

Errors return a JSON body:

```json
{
  "message": "Validation failed",
  "errors": { "email": "Enter a valid email address." }
}
```

`errors` is present only for validation and conflict responses and is keyed by field name.

| Status | Used for |
|--------|----------|
| 200 | Success |
| 201 | Resource created |
| 400 | Validation failure, malformed JSON, invalid id |
| 401 | Missing or invalid credentials or token |
| 404 | Unknown employee or route |
| 409 | Duplicate email or username |
| 500 | Unhandled server error (`{ "message": "Internal server error" }`) |

Messages returned with `401`:

| Condition | Message |
|-----------|---------|
| No token | `Not authenticated. Please log in.` |
| Bad signature or malformed token | `Invalid token.` |
| Expired token | `Session expired. Please log in again.` |
| User no longer exists | `User no longer exists.` |
| Wrong email or password (login) | `Invalid email or password.` |

## Auth

### POST /auth/register

Body:

```json
{
  "username": "arnab_01",
  "email": "arnab@example.com",
  "password": "Passw0rd123"
}
```

`201 Created` (sets the `token` cookie):

```json
{
  "message": "Success",
  "user": {
    "id": "665f1c2e9b1d4a0012ab34cd",
    "username": "arnab_01",
    "email": "arnab@example.com",
    "createdAt": "2026-12-26T10:15:30.123Z",
    "updatedAt": "2026-12-26T10:15:30.123Z"
  }
}
```

`400` validation failed. `409` email or username already taken:

```json
{
  "message": "Email or username already exists",
  "errors": {
    "email": "This email is already registered.",
    "username": "This username is already taken."
  }
}
```

Only the fields that conflict are included in `errors`. Usernames are compared case-insensitively.

### POST /auth/login

Body:

```json
{ "email": "arnab@example.com", "password": "Passw0rd123" }
```

`200 OK` (sets the `token` cookie), same response body as register.
`400` validation failed. `401` invalid credentials.

Unknown email and wrong password return the same message.

### POST /auth/logout

No body. Always returns `200`:

```json
{ "message": "Logged out" }
```

### GET /auth/me

`200 OK`:

```json
{
  "user": {
    "id": "665f1c2e9b1d4a0012ab34cd",
    "username": "arnab_01",
    "email": "arnab@example.com",
    "createdAt": "2026-12-26T10:15:30.123Z",
    "updatedAt": "2026-12-26T10:15:30.123Z"
  }
}
```

`401` if not authenticated.

## Employees

All employee routes require authentication.

Employee object:

```json
{
  "id": "665f2a7d9b1d4a0012ab35e1",
  "name": "Riya Sen",
  "department": "Engineering",
  "role": "Backend Developer",
  "salary": 65000,
  "joinDate": "2025-07-01T00:00:00.000Z",
  "createdAt": "2026-12-26T10:20:00.000Z",
  "updatedAt": "2026-12-26T10:20:00.000Z"
}
```

### GET /employees

Query parameters, all optional:

| Name | Values | Default |
|------|--------|---------|
| `search` | Text matched against `name`, `department` and `role` (case-insensitive substring) | none |
| `sortBy` | `name`, `department`, `role`, `salary`, `joinDate`, `createdAt` | `createdAt` |
| `order` | `asc`, `desc` | `desc` |

An unrecognised `sortBy` falls back to the default. Any `order` other than `asc` sorts descending. Text sorting is case-insensitive.

`200 OK`:

```json
{
  "count": 1,
  "employees": [ { "id": "665f2a7d9b1d4a0012ab35e1", "name": "Riya Sen", "...": "..." } ]
}
```

An empty result returns `200` with `count: 0` and an empty array.

### POST /employees

Body (all fields required):

```json
{
  "name": "Riya Sen",
  "department": "Engineering",
  "role": "Backend Developer",
  "salary": 65000,
  "joinDate": "2025-07-01"
}
```

`201 Created`:

```json
{ "employee": { "id": "665f2a7d9b1d4a0012ab35e1", "...": "..." } }
```

`400` validation failed.

### PUT /employees/:id

Replaces all editable fields. The body is the same as for `POST /employees`.

`200 OK`: `{ "employee": { ... } }`

`400` invalid id (`Invalid employee id`) or validation failed.
`404` `Employee not found`.

### DELETE /employees/:id

`200 OK`:

```json
{ "message": "Employee deleted", "id": "665f2a7d9b1d4a0012ab35e1" }
```

`400` invalid id. `404` `Employee not found`.

## Validation

| Field | Rule | Message |
|-------|------|---------|
| `username` | 3 to 20 characters, `[A-Za-z0-9_]` | Username must be 3-20 characters: letters, numbers, underscore. |
| `email` | `local@domain.tld`, lowercased before storage | Enter a valid email address. |
| `password` (register) | 8 to 72 characters, at least one letter and one digit | Password must be 8-72 characters with at least one letter and one number. |
| `password` (login) | non-empty | Password is required. |
| `name` | 2 to 80 characters, trimmed | Name must be 2-80 characters. |
| `department` | 2 to 60 characters, trimmed | Department must be 2-60 characters. |
| `role` | 2 to 60 characters, trimmed | Role must be 2-60 characters. |
| `salary` | number from 0 to 1,000,000,000 (numeric strings are coerced) | Salary must be a number between 0 and 1,000,000,000. |
| `joinDate` | any date `new Date()` can parse | Enter a valid join date. |

Auth fields must be strings. Object values are rejected.

## Examples

```bash
# Register; -c stores the session cookie
curl -i -c cookies.txt -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"arnab_01","email":"arnab@example.com","password":"Passw0rd123"}'

# Authenticated request; -b sends the cookie
curl -b cookies.txt "http://localhost:5000/api/employees?search=eng&sortBy=salary&order=desc"

# Create
curl -b cookies.txt -X POST http://localhost:5000/api/employees \
  -H "Content-Type: application/json" \
  -d '{"name":"Riya Sen","department":"Engineering","role":"Backend Developer","salary":65000,"joinDate":"2025-07-01"}'

# Unauthenticated request returns 401
curl -i http://localhost:5000/api/employees
```

Bearer authentication:

```bash
curl -H "Authorization: Bearer <jwt>" http://localhost:5000/api/employees
```

## Postman

`postman/WeIntern_Week2_Auth_Employee_CRUD.postman_collection.json` contains 15 requests to be run in order. It checks the success paths and the 400, 401, 404 and 409 cases for both modules. Postman's cookie jar carries the session between requests.
