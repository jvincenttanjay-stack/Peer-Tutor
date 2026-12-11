const Recommendation = require("../models/Recommendation");
const Student = require("../models/Student");

// =====================================
// CREATE RECOMMENDATION
// =====================================

exports.createRecommendation = async (req, res) => {
    try {
        if (req.user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Only administrators can create recommendations."
            });
        }

        const {
            student_id,
            tutor_id,
            subject_id,
            match_score,
            reason
        } = req.body;

        if (!student_id || !tutor_id || !subject_id) {
            return res.status(400).json({
                success: false,
                message: "Student, tutor, and subject are required."
            });
        }

        const studentId = Number(student_id);
        const tutorId = Number(tutor_id);
        const subjectId = Number(subject_id);

        if (
            !Number.isInteger(studentId) || studentId <= 0 ||
            !Number.isInteger(tutorId) || tutorId <= 0 ||
            !Number.isInteger(subjectId) || subjectId <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid student, tutor, or subject ID."
            });
        }

        const recommendation = await Recommendation.create({
            student_id: studentId,
            tutor_id: tutorId,
            subject_id: subjectId,
            match_score: match_score ?? null,
            reason: reason ?? null
        });

        return res.status(201).json({
            success: true,
            message: "Recommendation created successfully.",
            recommendation
        });

    } catch (error) {
        console.error("Create Recommendation Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to create recommendation."
        });
    }
};

// =====================================
// GET MY RECOMMENDATIONS
// =====================================

exports.getMyRecommendations = async (req, res) => {
    try {
        if (req.user.role !== "Student") {
            return res.status(403).json({
                success: false,
                message: "Only students can view their recommendations."
            });
        }

        const student = await Student.findByUserId(req.user.user_id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student profile not found."
            });
        }

        const recommendations = await Recommendation.findByStudentId(
            student.student_id
        );

        return res.status(200).json({
            success: true,
            count: recommendations.length,
            recommendations
        });

    } catch (error) {
        console.error("Get My Recommendations Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve recommendations."
        });
    }
};

// =====================================
// GET ALL RECOMMENDATIONS
// =====================================

exports.getAllRecommendations = async (req, res) => {
    try {
        if (req.user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Only administrators can view all recommendations."
            });
        }

        const recommendations = await Recommendation.getAll();

        return res.status(200).json({
            success: true,
            count: recommendations.length,
            recommendations
        });

    } catch (error) {
        console.error("Get All Recommendations Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve recommendations."
        });
    }
};

// =====================================
// GET RECOMMENDATION BY ID
// =====================================

exports.getRecommendationById = async (req, res) => {
    try {
        const recommendationId = Number(req.params.id);

        if (!Number.isInteger(recommendationId) || recommendationId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid recommendation ID."
            });
        }

        const recommendation = await Recommendation.findById(
            recommendationId
        );

        if (!recommendation) {
            return res.status(404).json({
                success: false,
                message: "Recommendation not found."
            });
        }

        if (req.user.role !== "Admin") {
            if (req.user.role !== "Student") {
                return res.status(403).json({
                    success: false,
                    message: "Access denied."
                });
            }

            const student = await Student.findByUserId(req.user.user_id);

            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: "Student profile not found."
                });
            }

            if (Number(student.student_id) !== Number(recommendation.student_id)) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to view this recommendation."
                });
            }
        }

        return res.status(200).json({
            success: true,
            recommendation
        });

    } catch (error) {
        console.error("Get Recommendation Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve recommendation."
        });
    }
};

// =====================================
// UPDATE RECOMMENDATION
// =====================================

exports.updateRecommendation = async (req, res) => {
    try {
        if (req.user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Only administrators can update recommendations."
            });
        }

        const recommendationId = Number(req.params.id);

        if (!Number.isInteger(recommendationId) || recommendationId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid recommendation ID."
            });
        }

        const existingRecommendation = await Recommendation.findById(
            recommendationId
        );

        if (!existingRecommendation) {
            return res.status(404).json({
                success: false,
                message: "Recommendation not found."
            });
        }

        const allowedFields = [
            "student_id",
            "tutor_id",
            "subject_id",
            "match_score",
            "reason"
        ];

        const updateData = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }

        for (const field of ["student_id", "tutor_id", "subject_id"]) {
            if (updateData[field] !== undefined) {
                const id = Number(updateData[field]);

                if (!Number.isInteger(id) || id <= 0) {
                    return res.status(400).json({
                        success: false,
                        message: `Invalid ${field}.`
                    });
                }

                updateData[field] = id;
            }
        }

        const updatedRecommendation = await Recommendation.update(
            recommendationId,
            updateData
        );

        return res.status(200).json({
            success: true,
            message: "Recommendation updated successfully.",
            recommendation: updatedRecommendation
        });

    } catch (error) {
        console.error("Update Recommendation Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update recommendation."
        });
    }
};

// =====================================
// DELETE RECOMMENDATION
// =====================================

exports.deleteRecommendation = async (req, res) => {
    try {
        if (req.user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Only administrators can delete recommendations."
            });
        }

        const recommendationId = Number(req.params.id);

        if (!Number.isInteger(recommendationId) || recommendationId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid recommendation ID."
            });
        }

        const recommendation = await Recommendation.findById(
            recommendationId
        );

        if (!recommendation) {
            return res.status(404).json({
                success: false,
                message: "Recommendation not found."
            });
        }

        const deleted = await Recommendation.delete(recommendationId);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Recommendation could not be deleted."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Recommendation deleted successfully."
        });

    } catch (error) {
        console.error("Delete Recommendation Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to delete recommendation."
        });
    }
};
