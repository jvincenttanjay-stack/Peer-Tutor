const Session = require("../models/Session");
const Student = require("../models/Student");
const TutorProfile = require("../models/TutorProfile");
const Subject = require("../models/Subject");

// =====================================
// BOOK A TUTORING SESSION
// =====================================

exports.createSession = async (req, res) => {
    try {
        const {
            tutor_id,
            subject_id,
            session_date,
            start_time,
            end_time,
            meeting_type
        } = req.body;

        if (
            !tutor_id ||
            !subject_id ||
            !session_date ||
            !start_time ||
            !end_time
        ) {
            return res.status(400).json({
                success: false,
                message: "Tutor, subject, date, start time, and end time are required."
            });
        }

        const tutorId = Number(tutor_id);
        const subjectId = Number(subject_id);

        if (
            !Number.isInteger(tutorId) ||
            tutorId <= 0 ||
            !Number.isInteger(subjectId) ||
            subjectId <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid tutor or subject ID."
            });
        }

        const student = await Student.findByUserId(req.user.user_id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student profile not found."
            });
        }

        const tutor = await TutorProfile.findById(tutorId);

        if (!tutor || tutor.verification_status !== "Verified") {
            return res.status(400).json({
                success: false,
                message: "This tutor is not available for booking."
            });
        }

        const subject = await Subject.findById(subjectId);

        if (!subject) {
            return res.status(404).json({
                success: false,
                message: "Subject not found."
            });
        }

        if (
            typeof session_date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(session_date)
        ) {
            return res.status(400).json({
                success: false,
                message: "Session date must use YYYY-MM-DD format."
            });
        }

        const start = new Date(`2000-01-01T${start_time}`);
        const end = new Date(`2000-01-01T${end_time}`);

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            start >= end
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid session time. End time must be later than start time."
            });
        }

        const allowedMeetingTypes = ["Online", "Face-to-Face"];

        const selectedMeetingType = meeting_type || "Online";

        if (!allowedMeetingTypes.includes(selectedMeetingType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid meeting type."
            });
        }

        const session = await Session.create({
            student_id: student.student_id,
            tutor_id: tutorId,
            subject_id: subjectId,
            session_date,
            start_time,
            end_time,
            status: "Pending",
            meeting_type: selectedMeetingType
        });

        return res.status(201).json({
            success: true,
            message: "Tutoring session booked successfully.",
            session
        });

    } catch (error) {
        console.error("Create Session Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to book tutoring session."
        });
    }
};

// =====================================
// GET MY SESSIONS
// =====================================

exports.getMySessions = async (req, res) => {
    try {
        let sessions = [];

        if (req.user.role === "Student") {
            const student = await Student.findByUserId(req.user.user_id);

            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: "Student profile not found."
                });
            }

            sessions = await Session.findByStudentId(student.student_id);
        } else if (req.user.role === "Tutor") {
            const tutor = await TutorProfile.findByUserId(req.user.user_id);

            if (!tutor) {
                return res.status(404).json({
                    success: false,
                    message: "Tutor profile not found."
                });
            }

            sessions = await Session.findByTutorId(tutor.tutor_id);
        } else if (req.user.role === "Admin") {
            sessions = await Session.getAll();
        } else {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        return res.status(200).json({
            success: true,
            count: sessions.length,
            sessions
        });

    } catch (error) {
        console.error("Get Sessions Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve sessions."
        });
    }
};

// =====================================
// GET SESSION BY ID
// =====================================

exports.getSessionById = async (req, res) => {
    try {
        const sessionId = Number(req.params.id);

        if (!Number.isInteger(sessionId) || sessionId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid session ID."
            });
        }

        const session = await Session.findById(sessionId);

        if (!session) {
            return res.status(404).json({
                success: false,
                message: "Session not found."
            });
        }

        if (req.user.role !== "Admin") {
            let ownsSession = false;

            if (req.user.role === "Student") {
                const student = await Student.findByUserId(req.user.user_id);
                ownsSession = student && student.student_id === session.student_id;
            }

            if (req.user.role === "Tutor") {
                const tutor = await TutorProfile.findByUserId(req.user.user_id);
                ownsSession = tutor && tutor.tutor_id === session.tutor_id;
            }

            if (!ownsSession) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to view this session."
                });
            }
        }

        return res.status(200).json({
            success: true,
            session
        });

    } catch (error) {
        console.error("Get Session Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve session."
        });
    }
};

// =====================================
// UPDATE SESSION STATUS
// =====================================

exports.updateSessionStatus = async (req, res) => {
    try {
        const sessionId = Number(req.params.id);
        const { status } = req.body;

        if (!Number.isInteger(sessionId) || sessionId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid session ID."
            });
        }

        if (!["Pending", "Confirmed", "Completed", "Cancelled"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid session status."
            });
        }

        const session = await Session.findById(sessionId);

        if (!session) {
            return res.status(404).json({
                success: false,
                message: "Session not found."
            });
        }

        if (req.user.role !== "Admin") {
            let authorized = false;

            if (req.user.role === "Student") {
                const student = await Student.findByUserId(req.user.user_id);
                authorized = student && student.student_id === session.student_id;

                if (status !== "Cancelled") {
                    authorized = false;
                }
            }

            if (req.user.role === "Tutor") {
                const tutor = await TutorProfile.findByUserId(req.user.user_id);
                authorized = tutor && tutor.tutor_id === session.tutor_id;

                if (!["Confirmed", "Cancelled", "Completed"].includes(status)) {
                    authorized = false;
                }
            }

            if (!authorized) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to update this session."
                });
            }
        }

        const updatedSession = await Session.update(sessionId, { status });

        return res.status(200).json({
            success: true,
            message: "Session status updated successfully.",
            session: updatedSession
        });

    } catch (error) {
        console.error("Update Session Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update session."
        });
    }
};
