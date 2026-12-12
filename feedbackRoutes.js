const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const feedbackController = require("../controllers/feedbackController");

router.get("/", authMiddleware, feedbackController.getMyFeedback);
router.get("/session/:sessionId", authMiddleware, feedbackController.getFeedbackBySession);

router.post("/", authMiddleware, roleMiddleware("Student"), feedbackController.createFeedback);

router.put("/:feedbackId", authMiddleware, roleMiddleware("Student", "Admin"), feedbackController.updateFeedback);
router.delete("/:feedbackId", authMiddleware, roleMiddleware("Student", "Admin"), feedbackController.deleteFeedback);

module.exports = router;