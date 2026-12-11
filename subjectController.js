const Subject = require("../models/Subject");

// =====================================
// GET ALL SUBJECTS
// =====================================

exports.getAllSubjects = async (req, res) => {
    try {
        const subjects = await Subject.getAll();

        return res.status(200).json({
            success: true,
            count: subjects.length,
            subjects
        });

    } catch (error) {
        console.error("Get Subjects Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve subjects."
        });
    }
};

// =====================================
// GET SUBJECT BY ID
// =====================================

exports.getSubjectById = async (req, res) => {
    try {
        const subjectId = Number(req.params.id);

        if (!Number.isInteger(subjectId) || subjectId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid subject ID."
            });
        }

        const subject = await Subject.findById(subjectId);

        if (!subject) {
            return res.status(404).json({
                success: false,
                message: "Subject not found."
            });
        }

        return res.status(200).json({
            success: true,
            subject
        });

    } catch (error) {
        console.error("Get Subject Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve subject."
        });
    }
};
