/**
 * Entry point: loads env vars, connects to MongoDB, then starts the HTTP server.
 */
require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT || 5000;

// Fail fast if the secret is missing or too weak: JWTs signed with a bad secret are insecure.
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
    console.error(
        "FATAL: JWT_SECRET is missing or too short. Check backend/.env",
    );
    process.exit(1);
}

(async () => {
    await connectDB();
    app.listen(PORT, () =>
        console.log(`API running on http://localhost:${PORT}`),
    );
})();
