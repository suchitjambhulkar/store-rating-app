const express = require("express");

const {
    updatePassword,
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    getAdminStats
} = require("../controllers/user.controller");

const {
    authenticate
} = require("../middleware/auth.middleware");

const {
    authorize
} = require("../middleware/role.middleware");

const {
    passwordValidator,
    userCreateValidator
} = require("../validators/auth.validator");

const { body } = require("express-validator");

const updateUserValidator = [
    body("name").trim().isLength({ min: 20, max: 60 }).withMessage("Name must be between 20 and 60 characters"),
    body("email").trim().isEmail().withMessage("Please provide a valid email"),
    body("address").trim().isLength({ max: 400 }).withMessage("Address cannot exceed 400 characters"),
    body("role").isIn(["USER", "ADMIN", "STORE_OWNER"]).withMessage("Invalid user role")
];

const router = express.Router();


// =========================================
// LOGGED-IN USER
// UPDATE PASSWORD
// =========================================

router.put(
    "/password",
    authenticate,
    passwordValidator,
    updatePassword
);


// =========================================
// ADMIN
// CREATE USER
// =========================================

router.post(
    "/",
    authenticate,
    authorize("ADMIN"),
    userCreateValidator,
    createUser
);


// =========================================
// ADMIN
// GET ALL USERS
// =========================================

router.get(
    "/",
    authenticate,
    authorize("ADMIN"),
    getAllUsers
);


// =========================================
// ADMIN
// GET STATISTICS
// =========================================

router.get(
    "/stats",
    authenticate,
    authorize("ADMIN"),
    getAdminStats
);

router.get(
    "/:id",
    authenticate,
    authorize("ADMIN"),
    getUserById
);

router.put(
    "/:id",
    authenticate,
    authorize("ADMIN"),
    updateUserValidator,
    updateUser
);


module.exports = router;