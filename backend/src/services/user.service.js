const pool = require("../config/db");
const bcrypt = require("bcrypt");

const updatePassword = async (userId, newPassword) => {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE users SET password = $1 WHERE id = $2", [hashedPassword, userId]);
};

const createUser = async (userData) => {
    const { name, email, password, address, role } = userData;
    const allowedRoles = ["USER", "ADMIN", "STORE_OWNER"];
    const userRole = role || "USER";

    if (!allowedRoles.includes(userRole)) {
        throw new Error("Invalid user role");
    }

    const existingUser = await pool.query("SELECT id FROM users WHERE LOWER(email) = LOWER($1)", [email]);
    if (existingUser.rows.length > 0) {
        throw new Error("Email already registered");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
        `INSERT INTO users (name, email, password, address, role)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, name, email, address, role, created_at`,
        [name.trim(), email.trim().toLowerCase(), hashedPassword, address.trim(), userRole]
    );
    return result.rows[0];
};

const getAllUsers = async (filters = {}) => {
    const {
        name = "",
        email = "",
        address = "",
        role = "",
        sortBy = "name",
        sortOrder = "asc"
    } = filters;
    const allowedSortFields = {
        id: "u.id",
        name: "u.name",
        email: "u.email",
        address: "u.address",
        role: "u.role",
        rating: "owner_rating"
    };
    const orderField = allowedSortFields[sortBy] || "u.name";
    const direction = String(sortOrder).toLowerCase() === "desc" ? "DESC" : "ASC";
    const roleFilter = role ? String(role).trim().toUpperCase() : "";

    const result = await pool.query(
        `SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
                COALESCE((
                    SELECT ROUND(AVG(r.rating)::numeric, 2)
                    FROM stores s
                    JOIN ratings r ON r.store_id = s.id
                    WHERE s.owner_id = u.id
                ), 0) AS owner_rating
         FROM users u
         WHERE u.name ILIKE $1
           AND u.email ILIKE $2
           AND u.address ILIKE $3
           AND ($4 = '' OR u.role = $4)
         ORDER BY ${orderField} ${direction}, u.id ASC`,
        [`%${name}%`, `%${email}%`, `%${address}%`, roleFilter]
    );
    return result.rows;
};

const getUserById = async (userId) => {
    const result = await pool.query(
        `SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
                COALESCE((
                    SELECT ROUND(AVG(r.rating)::numeric, 2)
                    FROM stores s JOIN ratings r ON r.store_id = s.id
                    WHERE s.owner_id = u.id
                ), 0) AS owner_rating
         FROM users u WHERE u.id = $1`,
        [userId]
    );
    return result.rows[0] || null;
};

const updateUser = async (userId, updates) => {
    const allowedRoles = ["USER", "ADMIN", "STORE_OWNER"];
    const role = updates.role || "USER";
    if (!allowedRoles.includes(role)) {
        throw new Error("Invalid user role");
    }
    const result = await pool.query(
        `UPDATE users
         SET name = $1, email = $2, address = $3, role = $4
         WHERE id = $5
         RETURNING id, name, email, address, role, created_at`,
        [updates.name.trim(), updates.email.trim().toLowerCase(), updates.address.trim(), role, userId]
    );
    return result.rows[0] || null;
};

const getAdminStats = async () => {
    const result = await pool.query(`
        SELECT
            (SELECT COUNT(*) FROM users) AS total_users,
            (SELECT COUNT(*) FROM stores) AS total_stores,
            (SELECT COUNT(*) FROM ratings) AS total_ratings
    `);
    return result.rows[0];
};

module.exports = {
    updatePassword,
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    getAdminStats
};
