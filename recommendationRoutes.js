
const express = require("express");
const router = express.Router();
console.log("RECOMMENDATION ROUTES FILE LOADED");

const recommendationController = require("../controllers/recommendationController");

const authMiddleware = require("../middleware/authMiddleware");

// =====================================
// RECOMMENDATION ROUTES
// =====================================

// Get recommendations belonging to the logged-in student
router.get(
    "/my-recommendations",
    authMiddleware,
    recommendationController.getMyRecommendations
);

// Find matching tutors for the logged-in student
router.get(
    "/smart-tutor-matches",
    authMiddleware,
    recommendationController.getSmartTutorMatches
);

// Create Learning Needs for the logged-in student
router.post(
    "/student-learning-needs",
    authMiddleware,
    recommendationController.createMyLearningNeed
);

// Get all recommendations (Admin only, checked in controller)
router.get(
    "/",
    authMiddleware,
    recommendationController.getAllRecommendations
);

// Create recommendation (Admin only, checked in controller)
router.post(
    "/",
    authMiddleware,
    recommendationController.createRecommendation
);

// Get a specific recommendation
router.get(
    "/:id",
    authMiddleware,
    recommendationController.getRecommendationById
);

// Update Learning Needs for the logged-in student
router.put(
    "/student-learning-needs/:id",
    authMiddleware,
    recommendationController.updateMyLearningNeed
);

// Update recommendation (Admin only, checked in controller)
router.put(
    "/:id",
    authMiddleware,
    recommendationController.updateRecommendation
);

// Delete recommendation (Admin only, checked in controller)
router.delete(
    "/:id",
    authMiddleware,
    recommendationController.deleteRecommendation
);

module.exports = router;
