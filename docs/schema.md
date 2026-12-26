# Database Schema

MongoDB, accessed through Mongoose. The database name is taken from `MONGO_URI` (`weintern_week2` in the example configuration). Collections and indexes are created by Mongoose on first use, so there are no migration files.

| Collection | Model file |
|------------|------------|
| `users` | `backend/src/auth/auth.model.js` |
| `employees` | `backend/src/employees/employee.model.js` |

The collections are independent. There is no reference from `employees` to `users`, so every authenticated user sees the same employee list.

## users

| Field | Type | Constraints |
|-------|------|-------------|
| `_id` | ObjectId | Primary key |
| `username` | String | Required, trimmed, 3 to 20 characters, unique (case-insensitive) |
| `email` | String | Required, trimmed, lowercased, unique |
| `password` | String | Required, bcrypt hash, `select: false` |
| `createdAt` | Date | Set by Mongoose timestamps |
| `updatedAt` | Date | Set by Mongoose timestamps |

Stored document:

```json
{
  "_id": { "$oid": "665f1c2e9b1d4a0012ab34cd" },
  "username": "arnab_01",
  "email": "arnab@example.com",
  "password": "$2a$12$...",
  "createdAt": { "$date": "2026-12-26T10:15:30.123Z" },
  "updatedAt": { "$date": "2026-12-26T10:15:30.123Z" },
  "__v": 0
}
```

Passwords are hashed with bcrypt (cost factor 12) before insert. `password` is excluded from query results unless requested with `.select('+password')`, and the `toJSON` transform removes it, along with `__v`, and renames `_id` to `id`.

The 8 to 72 character password policy is enforced in `auth.validators.js`. The model only ever receives the hash. 72 is the number of bytes bcrypt reads.

## employees

| Field | Type | Constraints |
|-------|------|-------------|
| `_id` | ObjectId | Primary key |
| `name` | String | Required, trimmed, 2 to 80 characters |
| `department` | String | Required, trimmed, 2 to 60 characters |
| `role` | String | Required, trimmed, 2 to 60 characters |
| `salary` | Number | Required, minimum 0 |
| `joinDate` | Date | Required |
| `createdAt` | Date | Set by Mongoose timestamps |
| `updatedAt` | Date | Set by Mongoose timestamps |

Stored document:

```json
{
  "_id": { "$oid": "665f2a7d9b1d4a0012ab35e1" },
  "name": "Riya Sen",
  "department": "Engineering",
  "role": "Backend Developer",
  "salary": 65000,
  "joinDate": { "$date": "2025-07-01T00:00:00.000Z" },
  "createdAt": { "$date": "2026-12-26T10:20:00.000Z" },
  "updatedAt": { "$date": "2026-12-26T10:20:00.000Z" },
  "__v": 0
}
```

`department` and `role` are free text. The preset lists offered by the UI live in `frontend/src/data/departments.js`, and the API accepts any value within the length limits.

Requests are validated in `employee.validators.js` before they reach Mongoose. The schema constraints act as a second check, and updates run with `runValidators: true`.

## Indexes

| Collection | Index | Options |
|------------|-------|---------|
| `users` | `{ email: 1 }` | unique |
| `users` | `{ username: 1 }` | unique, collation `{ locale: 'en', strength: 2 }` |
| `employees` | `{ name: 1 }` | |
| `employees` | `{ department: 1 }` | |

The unique indexes also cover the case where two registrations race past the application-level duplicate check. The resulting duplicate key error (code `11000`) is mapped to a `409` response by the error handler.

## Queries

Registration checks for existing users, then inserts:

```js
User.findOne({ email })
User.findOne({ username }).collation({ locale: 'en', strength: 2 })
User.create({ username, email, password: hash })
```

Login loads the stored hash:

```js
User.findOne({ email }).select('+password')
```

The auth middleware resolves the token subject:

```js
User.findById(payload.sub)
```

Employee listing combines search and sort. The search term is regex-escaped and the sort field is checked against a whitelist:

```js
Employee.find({ $or: [{ name: rx }, { department: rx }, { role: rx }] })
  .collation({ locale: 'en', strength: 2 })
  .sort({ [sortBy]: order, _id: 1 })
```

Writes:

```js
Employee.create(data)
Employee.findByIdAndUpdate(id, data, { new: true, runValidators: true })
Employee.findByIdAndDelete(id)
```

The update and delete calls return `null` when no document matches, which the controller reports as `404`.

## Notes

- Deletes are permanent. There is no soft-delete flag.
- To scope employees to the user who created them, add `createdBy: { type: ObjectId, ref: 'User', required: true, index: true }` to the employee schema and filter the list, update and delete queries on `createdBy: req.user._id`.
- `salary` is stored as a double. For payroll use, store integer amounts in the smallest currency unit or use a decimal type.
- To move to a relational database, replace `config/db.js`, the two model files and the query calls in the controllers and `auth.middleware.js`. The route layer, error format and frontend do not depend on MongoDB.
