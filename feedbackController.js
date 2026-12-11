const Feedback = require("../models/Feedback");
const Session = require("../models/Session");
const Student = require("../models/Student");
const TutorProfile = require("../models/TutorProfile");

const getMyFeedback = async (req, res) => {
    try {
        const { user_id, role } = req.user;

        if (role === "Student") {
            const student = await Student.findByUserId(user_id);

            if (!student) {
                return res.status(404).json({
                    message: "Student profile not found."
                });
            }

            const feedback = await Feedback.findByStudentId(
                student.student_id
            );

            return res.status(200).json({
                message: "Feedback retrieved successfully.",
                feedback
            });
        }

        if (role === "Tutor") {
            const tutor = await TutorProfile.findByUserId(user_id);

            if (!tutor) {
                return res.status(404).json({
                    message: "Tutor profile not found."
                });
            }

            const sessions = await Session.findByTutorId(tutor.tutor_id);

            const feedbackGroups = await Promise.all(
                sessions.map(session =>
                    Feedback.findBySessionId(session.session_id)
                )
            );

            const feedback = feedbackGroups.filter(Boolean);

            return res.status(200).json({
                message: "Feedback retrieved successfully.",
                feedback
            });
        }

        if (role === "Admin") {
            const feedback = await Feedback.getAll();

            return res.status(200).json({
                message: "All feedback retrieved successfully.",
                feedback
            });
        }

        return res.status(403).json({
            message: "You are not authorized to view feedback."
        });
    } catch (error) {
        console.error("Get my feedback error:", error);

        return res.status(500).json({
            message: "Failed to retrieve feedback."
        });
    }
};

const getFeedbackBySession = async (req, res) => {
    try {
        const sessionId = Number(req.params.sessionId);

        if (!Number.isInteger(sessionId) || sessionId <= 0) {
            return res.status(400).json({
                message: "Invalid session ID."
            });
        }

        const session = await Session.findById(sessionId);

        if (!session) {
            return res.status(404).json({
                message: "Session not found."
            });
        }

        const { user_id, role } = req.user;

        if (role === "Student") {
            const student = await Student.findByUserId(user_id);

            if (!student || student.student_id !== session.student_id) {
                return res.status(403).json({
                    message: "You are not authorized to view this feedback."
                });
            }
        } else if (role === "Tutor") {
            const tutor = await TutorProfile.findByUserId(user_id);

            if (!tutor || tutor.tutor_id !== session.tutor_id) {
                return res.status(403).json({
                    message: "You are not authorized to view this feedback."
                });
            }
        } else if (role !== "Admin") {
            return res.status(403).json({
                message: "You are not authorized to view this feedback."
            });
        }

        const feedback = await Feedback.findBySessionId(sessionId);

        return res.status(200).json({
            message: "Feedback retrieved successfully.",
            feedback
        });
    } catch (error) {
        console.error("Get feedback by session error:", error);

        return res.status(500).json({
            message: "Failed to retrieve feedback."
        });
    }
};

const createFeedback = async (req, res) => {
    try {
        if (req.user.role !== "Student") {
            return res.status(403).json({
                message: "Only students can submit feedback."
            });
        }

        const { session_id, rating, review_comment } = req.body;
        const sessionId = Number(session_id);
        const parsedRating = Number(rating);

        if (!Number.isInteger(sessionId) || sessionId <= 0) {
            return res.status(400).json({
                message: "A valid session_id is required."
            });
        }

        if (!Number.isInteger(parsedRating) ||
            parsedRating < 1 ||
            parsedRating > 5) {
            return res.status(400).json({
                message: "Rating must be an integer from 1 to 5."
            });
        }

        if (
            review_comment !== undefined &&
            review_comment !== null &&
            typeof review_comment !== "string"
        ) {
            return res.status(400).json({
                message: "Review comment must be a string."
            });
        }

        const student = await Student.findByUserId(req.user.user_id);

        if (!student) {
            return res.status(404).json({
                message: "Student profile not found."
            });
        }

        const session = await Session.findById(sessionId);

        if (!session) {
            return res.status(404).json({
                message: "Session not found."
            });
        }

        if (session.student_id !== student.student_id) {
            return res.status(403).json({
                message: "You can only review your own sessions."
            });
        }

        if (session.status !== "Completed") {
            return res.status(400).json({
                message: "You can only review completed sessions."
            });
        }

        const existingFeedback = await Feedback.findBySessionId(sessionId);

        if (existingFeedback) {
            return res.status(409).json({
                message: "Feedback has already been submitted for this session."
            });
        }

        const feedback = await Feedback.create({
            session_id: sessionId,
            student_id: student.student_id,
            rating: parsedRating,
            review_comment: review_comment ?? null
        });

        return res.status(201).json({
            message: "Feedback submitted successfully.",
            feedback
        });
    } catch (error) {
        console.error("Create feedback error:", error);

        return res.status(500).json({
            message: "Failed to submit feedback."
        });
    }
};

const updateFeedback = async (req, res) => {
    try {
        if (!["Student", "Admin"].includes(req.user.role)) {
            return res.status(403).json({
                message: "You are not authorized to update feedback."
            });
        }

        const feedbackId = Number(req.params.feedbackId);

        if (!Number.isInteger(feedbackId) || feedbackId <= 0) {
            return res.status(400).json({
                message: "Invalid feedback ID."
            });
        }

        const existingFeedback = await Feedback.findById(feedbackId);

        if (!existingFeedback) {
            return res.status(404).json({
                message: "Feedback not found."
            });
        }

        if (req.user.role === "Student") {
            const student = await Student.findByUserId(req.user.user_id);

            if (!student || student.student_id !== existingFeedback.student_id) {
                return res.status(403).json({
                    message: "You can only update your own feedback."
                });
            }
        }

        const { rating, review_comment } = req.body;

        if (rating !== undefined) {
            const parsedRating = Number(rating);

            if (
                !Number.isInteger(parsedRating) ||
                parsedRating < 1 ||
                parsedRating > 5
            ) {
                return res.status(400).json({
                    message: "Rating must be an integer from 1 to 5."
                });
            }
        }

        if (
            review_comment !== undefined &&
            review_comment !== null &&
            typeof review_comment !== "string"
        ) {
            return res.status(400).json({
                message: "Review comment must be a string."
            });
        }

        const updatedFeedback = await Feedback.update(feedbackId, {
            rating: rating === undefined ? undefined : Number(rating),
            review_comment
        });

        return res.status(200).json({
            message: "Feedback updated successfully.",
            feedback: updatedFeedback
        });
    } catch (error) {
        console.error("Update feedback error:", error);

        return res.status(500).json({
            message: "Failed to update feedback."
        });
    }
};

const deleteFeedback = async (req, res) => {
    try {
        if (!["Student", "Admin"].includes(req.user.role)) {
            return res.status(403).json({
                message: "You are not authorized to delete feedback."
            });
        }

        const feedbackId = Number(req.params.feedbackId);

        if (!Number.isInteger(feedbackId) || feedbackId <= 0) {
            return res.status(400).json({
                message: "Invalid feedback ID."
            });
        }

        const existingFeedback = await Feedback.findById(feedbackId);

        if (!existingFeedback) {
            return res.status(404).json({
                message: "Feedback not found."
            });
        }

        if (req.user.role === "Student") {
            const student = await Student.findByUserId(req.user.user_id);

            if (!student || student.student_id !== existingFeedback.student_id) {
                return res.status(403).json({
                    message: "You can only delete your own feedback."
                });
            }
        }

        await Feedback.delete(feedbackId);

        return res.status(200).json({
            message: "Feedback deleted successfully."
        });
    } catch (error) {
        console.error("Delete feedback error:", error);

        return res.status(500).json({
            message: "Failed to delete feedback."
        });
    }
};

module.exports = {
    getMyFeedback,
    getFeedbackBySession,
    createFeedback,
    updateFeedback,
    deleteFeedback
};
