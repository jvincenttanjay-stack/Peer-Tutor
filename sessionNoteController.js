const SessionNote = require("../models/SessionNote");
const Session = require("../models/Session");
const Student = require("../models/Student");
const TutorProfile = require("../models/TutorProfile");

const getMyNotes = async (req, res) => {
    try {
        const { user_id, role } = req.user;

        if (role === "Tutor") {
            const tutor = await TutorProfile.findByUserId(user_id);

            if (!tutor) {
                return res.status(404).json({
                    message: "Tutor profile not found."
                });
            }

            const notes = await SessionNote.findByTutorId(tutor.tutor_id);

            return res.status(200).json({
                message: "Session notes retrieved successfully.",
                notes
            });
        }

        if (role === "Student") {
            const student = await Student.findByUserId(user_id);

            if (!student) {
                return res.status(404).json({
                    message: "Student profile not found."
                });
            }

            const sessions = await Session.findByStudentId(student.student_id);

            const noteGroups = await Promise.all(
                sessions.map(session =>
                    SessionNote.findBySessionId(session.session_id)
                )
            );

            const notes = noteGroups.flat();

            return res.status(200).json({
                message: "Session notes retrieved successfully.",
                notes
            });
        }

        if (role === "Admin") {
            const notes = await SessionNote.getAll();

            return res.status(200).json({
                message: "All session notes retrieved successfully.",
                notes
            });
        }

        return res.status(403).json({
            message: "You are not authorized to view session notes."
        });
    } catch (error) {
        console.error("Get my session notes error:", error);

        return res.status(500).json({
            message: "Failed to retrieve session notes."
        });
    }
};

const getNotesBySession = async (req, res) => {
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
                    message: "You are not authorized to view these notes."
                });
            }
        } else if (role === "Tutor") {
            const tutor = await TutorProfile.findByUserId(user_id);

            if (!tutor || tutor.tutor_id !== session.tutor_id) {
                return res.status(403).json({
                    message: "You are not authorized to view these notes."
                });
            }
        } else if (role !== "Admin") {
            return res.status(403).json({
                message: "You are not authorized to view these notes."
            });
        }

        const notes = await SessionNote.findBySessionId(sessionId);

        return res.status(200).json({
            message: "Session notes retrieved successfully.",
            notes
        });
    } catch (error) {
        console.error("Get session notes error:", error);

        return res.status(500).json({
            message: "Failed to retrieve session notes."
        });
    }
};

const createSessionNote = async (req, res) => {
    try {
        if (req.user.role !== "Tutor") {
            return res.status(403).json({
                message: "Only tutors can create session notes."
            });
        }

        const {
            session_id,
            subject_difficulty,
            learning_progress,
            study_notes
        } = req.body;

        const parsedSessionId = Number(session_id);

        if (!Number.isInteger(parsedSessionId) || parsedSessionId <= 0) {
            return res.status(400).json({
                message: "A valid session_id is required."
            });
        }

        if (
            subject_difficulty === undefined &&
            learning_progress === undefined &&
            study_notes === undefined
        ) {
            return res.status(400).json({
                message: "Provide at least one session note detail."
            });
        }

        const tutor = await TutorProfile.findByUserId(req.user.user_id);

        if (!tutor) {
            return res.status(404).json({
                message: "Tutor profile not found."
            });
        }

        const session = await Session.findById(parsedSessionId);

        if (!session) {
            return res.status(404).json({
                message: "Session not found."
            });
        }

        if (session.tutor_id !== tutor.tutor_id) {
            return res.status(403).json({
                message: "You can only write notes for your own sessions."
            });
        }

        const note = await SessionNote.create({
            session_id: parsedSessionId,
            tutor_id: tutor.tutor_id,
            subject_difficulty: subject_difficulty ?? null,
            learning_progress: learning_progress ?? null,
            study_notes: study_notes ?? null
        });

        return res.status(201).json({
            message: "Session note created successfully.",
            note
        });
    } catch (error) {
        console.error("Create session note error:", error);

        return res.status(500).json({
            message: "Failed to create session note."
        });
    }
};

const updateSessionNote = async (req, res) => {
    try {
        const noteId = Number(req.params.noteId);

        if (!Number.isInteger(noteId) || noteId <= 0) {
            return res.status(400).json({
                message: "Invalid note ID."
            });
        }

        if (!["Tutor", "Admin"].includes(req.user.role)) {
            return res.status(403).json({
                message: "You are not authorized to update session notes."
            });
        }

        const note = await SessionNote.findById(noteId);

        if (!note) {
            return res.status(404).json({
                message: "Session note not found."
            });
        }

        if (req.user.role === "Tutor") {
            const tutor = await TutorProfile.findByUserId(req.user.user_id);

            if (!tutor || tutor.tutor_id !== note.tutor_id) {
                return res.status(403).json({
                    message: "You can only update your own session notes."
                });
            }
        }

        const {
            subject_difficulty,
            learning_progress,
            study_notes
        } = req.body;

        const updatedNote = await SessionNote.update(noteId, {
            subject_difficulty,
            learning_progress,
            study_notes
        });

        return res.status(200).json({
            message: "Session note updated successfully.",
            note: updatedNote
        });
    } catch (error) {
        console.error("Update session note error:", error);

        return res.status(500).json({
            message: "Failed to update session note."
        });
    }
};

const deleteSessionNote = async (req, res) => {
    try {
        const noteId = Number(req.params.noteId);

        if (!Number.isInteger(noteId) || noteId <= 0) {
            return res.status(400).json({
                message: "Invalid note ID."
            });
        }

        if (!["Tutor", "Admin"].includes(req.user.role)) {
            return res.status(403).json({
                message: "You are not authorized to delete session notes."
            });
        }

        const note = await SessionNote.findById(noteId);

        if (!note) {
            return res.status(404).json({
                message: "Session note not found."
            });
        }

        if (req.user.role === "Tutor") {
            const tutor = await TutorProfile.findByUserId(req.user.user_id);

            if (!tutor || tutor.tutor_id !== note.tutor_id) {
                return res.status(403).json({
                    message: "You can only delete your own session notes."
                });
            }
        }

        await SessionNote.delete(noteId);

        return res.status(200).json({
            message: "Session note deleted successfully."
        });
    } catch (error) {
        console.error("Delete session note error:", error);

        return res.status(500).json({
            message: "Failed to delete session note."
        });
    }
};

module.exports = {
    getMyNotes,
    getNotesBySession,
    createSessionNote,
    updateSessionNote,
    deleteSessionNote
};
