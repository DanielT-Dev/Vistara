
const express = require("express");

const {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    loginUser,
    getCurrentUser,
    logoutUser,
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// CREATE ACCOUNT
router.post("/", createUser);

// LOGIN
router.post("/login", loginUser);

// RESTORE SESSION
router.get("/me", authMiddleware, getCurrentUser);

// LOGOUT
router.post("/logout", logoutUser);

// GET USERS
router.get("/", getUsers);

// GET USER
router.get("/:id", getUserById);

// UPDATE USER
router.put("/:id", authMiddleware, updateUser);

// DELETE USER
router.delete("/:id", authMiddleware, deleteUser);

module.exports = router;
