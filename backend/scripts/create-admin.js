require("dotenv").config();
const bcrypt = require("bcrypt");
const pool = require("../src/config/db");

const [name, email, password, ...addressParts] = process.argv.slice(2);
const address = addressParts.join(" ");

const fail = (message) => {
    console.error(message);
    process.exit(1);
};

if (!name || !email || !password || !address) {
    fail("Usage: npm run create-admin -- \"Full Name 20+ chars\" \"admin@example.com\" \"Password1!\" \"Admin address\"");
}
if (name.trim().length < 20 || name.trim().length > 60) fail("Name must be between 20 and 60 characters.");
if (address.trim().length > 400) fail("Address cannot exceed 400 characters.");
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("A valid email is required.");
if (password.length < 8 || password.length > 16 || !/[A-Z]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    fail("Password must be 8-16 characters with one uppercase letter and one special character.");
}

(async () => {
    try {
        const existing = await pool.query("SELECT id FROM users WHERE LOWER(email) = LOWER($1)", [email.trim()]);
        if (existing.rows.length) fail("A user with this email already exists.");

        const hashed = await bcrypt.hash(password, 10);
        await pool.query(
            `INSERT INTO users (name, email, password, address, role)
             VALUES ($1, $2, $3, $4, 'ADMIN')`,
            [name.trim(), email.trim().toLowerCase(), hashed, address.trim()]
        );
        console.log("Administrator account created successfully.");
    } catch (error) {
        console.error("Failed to create administrator:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
})();
