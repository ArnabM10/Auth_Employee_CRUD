/**
 * Express app setup (kept separate from server.js so it is easy to test).
 * Auth routes are public (except /me); employee routes are protected inside their router.
 */
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const authRoutes = require("./auth/auth.routes");
const employeeRoutes = require("./employees/employee.routes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// CORS: only the React app origin may call the API, and cookies are allowed (credentials).
app.use(
    cors({
        origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
        credentials: true,
    }),
);

app.use(express.json({ limit: "10kb" })); // parse JSON bodies, reject huge payloads
app.use(cookieParser()); // makes req.cookies available

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);

// Unknown API route
app.use("/api", (req, res) =>
    res.status(404).json({ message: "Route not found" }),
);

// Must be last: converts thrown errors into clean JSON responses
app.use(errorHandler);

module.exports = app;
