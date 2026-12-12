
const express = require("express");
const authController = require("../controllers/authController");

const router = express.Router();

// Register a Student or Tutor
router.post("/register", authController.register);

// Login
router.post("/login", authController.login);

module.exports = router;
