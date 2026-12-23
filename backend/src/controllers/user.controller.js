const { validationResult } = require("express-validator");
const userService = require("../services/user.service");


// =========================================
// UPDATE PASSWORD
// =========================================

const updatePassword = async (req, res) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        await userService.updatePassword(
            req.user.id,
            req.body.password
        );

        res.status(200).json({
            success: true,
            message: "Password updated successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to update password"
        });
    }
};


// =========================================
// CREATE USER - ADMIN
// =========================================

const createUser = async (req, res) => {
    try {

        const {
            name,
            email,
            password,
            address,
            role
        } = req.body;

        if (
            !name ||
            !email ||
            !password ||
            !address
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Name, email, password and address are required"
            });
        }

        const user = await userService.createUser({
            name,
            email,
            password,
            address,
            role
        });

        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: user
        });

    } catch (error) {
        console.error(error);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// =========================================
// GET ALL USERS - ADMIN
// =========================================

const getAllUsers = async (req, res) => {
    try {
        const users = await userService.getAllUsers(req.query);

        res.status(200).json({
            success: true,
            data: users
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch users"
        });
    }
};

const getUserById = async (req, res) => {
    try {
        const user = await userService.getUserById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        res.status(200).json({ success: true, data: user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to fetch user" });
    }
};

const updateUser = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }
        const user = await userService.updateUser(req.params.id, req.body);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        res.status(200).json({ success: true, message: "User updated successfully", data: user });
    } catch (error) {
        console.error(error);
        const status = error.code === "23505" ? 409 : 400;
        res.status(status).json({ success: false, message: error.code === "23505" ? "Email already registered" : error.message });
    }
};


// =========================================
// ADMIN STATISTICS
// =========================================

const getAdminStats = async (req, res) => {
    try {

        const stats =
            await userService.getAdminStats();

        res.status(200).json({
            success: true,
            data: stats
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch admin statistics"
        });
    }
};


module.exports = {
    updatePassword,
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    getAdminStats
};