const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const subjectController = require("../controllers/subjectController");

router.get("/", subjectController.getAllSubjects);
router.get("/:id", authMiddleware, subjectController.getSubjectById);

module.exports = router;