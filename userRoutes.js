const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const userController = require("../controllers/userController");

// Get logged-in user's profile
router.get("/me", authMiddleware, userController.getMyProfile);

// Update logged-in user's profile
router.put("/me", authMiddleware, userController.updateMyProfile);

module.exports = router;