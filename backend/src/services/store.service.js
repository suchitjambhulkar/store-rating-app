const pool = require("../config/db");

const getAllStores = async (userId, search = "", sortBy = "name", sortOrder = "asc") => {
    const allowedSortFields = {
        name: "s.name",
        email: "s.email",
        address: "s.address",
        rating: "overall_rating"
    };
    const orderField = allowedSortFields[sortBy] || "s.name";
    const direction = String(sortOrder).toLowerCase() === "desc" ? "DESC" : "ASC";
    const result = await pool.query(
        `SELECT s.id, s.name, s.email, s.address,
                COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) AS overall_rating,
                MAX(CASE WHEN r.user_id = $1 THEN r.rating ELSE NULL END) AS my_rating
         FROM stores s
         LEFT JOIN ratings r ON s.id = r.store_id
         WHERE s.name ILIKE $2 OR s.address ILIKE $2
         GROUP BY s.id
         ORDER BY ${orderField} ${direction}, s.id ASC`,
        [userId, `%${search}%`]
    );
    return result.rows;
};

const createStore = async (storeData) => {
    const { name, email, address, ownerId } = storeData;
    if (ownerId) {
        const owner = await pool.query(
            "SELECT id FROM users WHERE id = $1 AND role = 'STORE_OWNER'",
            [ownerId]
        );
        if (owner.rows.length === 0) {
            throw new Error("Owner must be an existing store owner");
        }
        const assigned = await pool.query("SELECT id FROM stores WHERE owner_id = $1", [ownerId]);
        if (assigned.rows.length > 0) {
            throw new Error("This store owner is already assigned to a store");
        }
    }
    const result = await pool.query(
        `INSERT INTO stores (name, email, address, owner_id)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, address, owner_id, created_at`,
        [name.trim(), email.trim().toLowerCase(), address.trim(), ownerId || null]
    );
    return result.rows[0];
};

const getAllStoresForAdmin = async (filters = {}) => {
    const { name = "", email = "", address = "", sortBy = "name", sortOrder = "asc" } = filters;
    const allowedSortFields = {
        id: "s.id",
        name: "s.name",
        email: "s.email",
        address: "s.address",
        rating: "overall_rating",
        owner: "u.name"
    };
    const orderField = allowedSortFields[sortBy] || "s.name";
    const direction = String(sortOrder).toLowerCase() === "desc" ? "DESC" : "ASC";
    const result = await pool.query(
        `SELECT s.id, s.name, s.email, s.address, s.owner_id,
                u.name AS owner_name, u.email AS owner_email,
                COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) AS overall_rating
         FROM stores s
         LEFT JOIN users u ON s.owner_id = u.id
         LEFT JOIN ratings r ON s.id = r.store_id
         WHERE s.name ILIKE $1 AND s.email ILIKE $2 AND s.address ILIKE $3
         GROUP BY s.id, u.name, u.email
         ORDER BY ${orderField} ${direction}, s.id ASC`,
        [`%${name}%`, `%${email}%`, `%${address}%`]
    );
    return result.rows;
};

const getStoreById = async (storeId) => {
    const result = await pool.query(
        `SELECT s.id, s.name, s.email, s.address, s.owner_id, s.created_at,
                u.name AS owner_name, u.email AS owner_email,
                COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) AS overall_rating
         FROM stores s
         LEFT JOIN users u ON s.owner_id = u.id
         LEFT JOIN ratings r ON s.id = r.store_id
         WHERE s.id = $1
         GROUP BY s.id, u.name, u.email`,
        [storeId]
    );
    return result.rows[0] || null;
};

const updateStore = async (storeId, storeData) => {
    const { name, email, address, ownerId } = storeData;
    if (ownerId) {
        const owner = await pool.query(
            "SELECT id FROM users WHERE id = $1 AND role = 'STORE_OWNER'",
            [ownerId]
        );
        if (owner.rows.length === 0) throw new Error("Owner must be an existing store owner");
        const assigned = await pool.query("SELECT id FROM stores WHERE owner_id = $1 AND id <> $2", [ownerId, storeId]);
        if (assigned.rows.length > 0) throw new Error("This store owner is already assigned to another store");
    }
    const result = await pool.query(
        `UPDATE stores SET name = $1, email = $2, address = $3, owner_id = $4
         WHERE id = $5
         RETURNING id, name, email, address, owner_id, created_at`,
        [name.trim(), email.trim().toLowerCase(), address.trim(), ownerId || null, storeId]
    );
    return result.rows[0] || null;
};

const getOwnerDashboard = async (ownerId) => {
    const storeResult = await pool.query(
        `SELECT s.id, s.name, s.email, s.address,
                COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) AS overall_rating
         FROM stores s LEFT JOIN ratings r ON s.id = r.store_id
         WHERE s.owner_id = $1 GROUP BY s.id`,
        [ownerId]
    );
    if (storeResult.rows.length === 0) return { store: null, ratings: [] };
    const store = storeResult.rows[0];
    const ratingResult = await pool.query(
        `SELECT u.id AS user_id, u.name AS user_name, u.email AS user_email,
                r.rating, r.created_at, r.updated_at
         FROM ratings r JOIN users u ON r.user_id = u.id
         WHERE r.store_id = $1
         ORDER BY r.updated_at DESC`,
        [store.id]
    );
    return { store, ratings: ratingResult.rows };
};

module.exports = {
    getAllStores,
    createStore,
    getAllStoresForAdmin,
    getStoreById,
    updateStore,
    getOwnerDashboard
};
