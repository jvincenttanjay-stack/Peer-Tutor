const Recommendation = require("../models/Recommendation");
const Student = require("../models/Student");
const StudentLearningNeed = require("../models/StudentLearningNeed");
console.log("StudentLearningNeed model:", typeof StudentLearningNeed.findByStudentId);
const TutorProfile = require("../models/TutorProfile");
const TutorSubject = require("../models/TutorSubject");
const TutorAvailability = require("../models/TutorAvailability");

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

        const learningNeeds = await StudentLearningNeed.findByStudentId(
            student.student_id
     );

     console.log("STUDENT ID:", student.student_id);
      console.log("LEARNING NEEDS:", learningNeeds);

     return res.status(200).json({
    success: true,
    count: recommendations.length,
    recommendations,
    studentLearningNeeds: learningNeeds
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
    console.log("GET RECOMMENDATION BY ID CALLED:", req.originalUrl);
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

// =====================================
// SMART TUTOR MATCHING
// =====================================

exports.getSmartTutorMatches = async (req, res) => {
    try {
        if (req.user.role !== "Student") {
            return res.status(403).json({
                success: false,
                message: "Only students can find tutor matches."
            });
        }

        const student = await Student.findByUserId(req.user.user_id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student profile not found."
            });
        }

        // Get the student's latest Learning Need
        const learningNeeds = await StudentLearningNeed.findByStudentId(
            student.student_id
        );

        if (!learningNeeds.length) {
            return res.status(404).json({
                success: false,
                message: "No saved Learning Needs found."
            });
        }

        const learningNeed = learningNeeds[0];

        // Get all verified tutors
        const tutors = await TutorProfile.getVerifiedTutors();

        // Match tutors based on verified subject
        const matchedTutors = [];

        for (const tutor of tutors) {
            const verifiedSubjects =
                await TutorSubject.findVerifiedByTutorId(tutor.tutor_id);

            const matchingSubject = verifiedSubjects.find(
                subject =>
                    Number(subject.subject_id) ===
                    Number(learningNeed.subject_id)
            );

            if (!matchingSubject) continue;

            const availability =
                await TutorAvailability.findAvailableByTutorId(
                    tutor.tutor_id
                );

            matchedTutors.push({
                ...tutor,
                matching_subject: matchingSubject.subject_name,
                proficiency_level: matchingSubject.proficiency_level,
                availability
            });
        }

        return res.status(200).json({
            success: true,
            learningNeed,
            count: matchedTutors.length,
            matches: matchedTutors
        });

    } catch (error) {
        console.error("Smart Tutor Matching Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to find matching tutors."
        });
    }
};

exports.updateMyLearningNeed = async (req, res) => {
    try {
        if (req.user.role !== "Student") {
            return res.status(403).json({
                success: false,
                message: "Only students can edit their Learning Needs."
            });
        }

        const student = await Student.findByUserId(req.user.user_id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student profile not found."
            });
        }

        const needId = Number(req.params.id);

        if (!Number.isInteger(needId) || needId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid Learning Need ID."
            });
        }

        console.log("Learning Need update data:", req.body);

        const updatedNeed = await StudentLearningNeed.update(
            needId,
            student.student_id,
            req.body
        );

        if (!updatedNeed) {
            return res.status(404).json({
                success: false,
                message: "Learning Need not found."
            });
        }

                // Keep the student's Profile Details learning goal synchronized
        if (req.body.learning_goals !== undefined) {
            await Student.update(student.student_id, {
                learning_goals: req.body.learning_goals
            });
        }

        return res.status(200).json({
            success: true,
            message: "Learning Needs updated successfully.",
            learningNeed: updatedNeed
        });

    } catch (error) {
        console.error("Update My Learning Need Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update Learning Needs."
        });
    }
};

exports.createMyLearningNeed = async (req, res) => {
    try {
        if (req.user.role !== "Student") {
            return res.status(403).json({
                success: false,
                message: "Only students can create Learning Needs."
            });
        }

        const student = await Student.findByUserId(req.user.user_id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student profile not found."
            });
        }

        const {
            subject_id,
            difficulty_level,
            learning_goals,
            preferred_learning_style
        } = req.body;

        if (!Number.isInteger(Number(subject_id)) || Number(subject_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid subject."
            });
        }

        const existingNeeds = await StudentLearningNeed.findByStudentId(
            student.student_id
        );

        if (existingNeeds.length > 0) {
            return res.status(409).json({
                success: false,
                message: "You already have saved Learning Needs. Please edit them instead."
            });
        }

        const learningNeed = await StudentLearningNeed.create({
            student_id: student.student_id,
            subject_id: Number(subject_id),
            difficulty_level,
            learning_goals,
            preferred_learning_style
        });

                // Also save the learning goal in the student's Profile Details
        await Student.update(student.student_id, {
            learning_goals: learning_goals || null
        });

        return res.status(201).json({
            success: true,
            message: "Learning Needs created successfully.",
            learningNeed
        });

    } catch (error) {
        console.error("Create My Learning Need Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create Learning Needs."
        });
    }
};