const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const tutorController = require("../controllers/tutorController");

router.get("/verified", authMiddleware, tutorController.getVerifiedTutors);
router.get("/", authMiddleware, roleMiddleware("Admin"), tutorController.getAllTutors);
router.get("/:id", authMiddleware, tutorController.getTutorById);
router.put("/:id", authMiddleware, roleMiddleware("Admin"), tutorController.updateTutorProfile);

module.exports = router;