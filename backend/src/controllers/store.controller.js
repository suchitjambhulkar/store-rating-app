const { validationResult } = require("express-validator");
const storeService = require("../services/store.service");

const getAllStores = async (req, res) => {
    try {
        const search = req.query.search || "";

        const stores = await storeService.getAllStores(
            req.user.id,
            search,
            req.query.sortBy,
            req.query.sortOrder
        );

        res.status(200).json({
            success: true,
            data: stores
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch stores"
        });
    }
};


const createStore = async (req, res) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const {
            name,
            email,
            address,
            ownerId
        } = req.body;

        const store = await storeService.createStore({
            name,
            email,
            address,
            ownerId
        });

        res.status(201).json({
            success: true,
            message: "Store created successfully",
            data: store
        });

    } catch (error) {
        console.error(error);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


const getAllStoresForAdmin = async (req, res) => {
    try {
        const stores = await storeService.getAllStoresForAdmin(req.query);

        res.status(200).json({
            success: true,
            data: stores
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch stores"
        });
    }
};


/* =========================================
   STORE OWNER DASHBOARD
========================================= */

const getOwnerDashboard = async (req, res) => {
    try {
        const result =
            await storeService.getOwnerDashboard(
                req.user.id
            );

        res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch owner dashboard"
        });
    }
};

const getStoreById = async (req, res) => {
    try {
        const store = await storeService.getStoreById(req.params.id);
        if (!store) return res.status(404).json({ success: false, message: "Store not found" });
        res.status(200).json({ success: true, data: store });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to fetch store" });
    }
};

const updateStore = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
        const store = await storeService.updateStore(req.params.id, req.body);
        if (!store) return res.status(404).json({ success: false, message: "Store not found" });
        res.status(200).json({ success: true, message: "Store updated successfully", data: store });
    } catch (error) {
        console.error(error);
        const status = error.code === "23505" ? 409 : 400;
        res.status(status).json({ success: false, message: error.code === "23505" ? "Store email already registered" : error.message });
    }
};


module.exports = {
    getAllStores,
    createStore,
    getAllStoresForAdmin,
    getStoreById,
    updateStore,
    getOwnerDashboard
};