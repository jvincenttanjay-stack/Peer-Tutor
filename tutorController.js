const TutorProfile = require("../models/TutorProfile");
const TutorSubject = require("../models/TutorSubject");
const TutorAvailability = require("../models/TutorAvailability");

// =====================================
// GET ALL VERIFIED TUTORS
// =====================================

exports.getVerifiedTutors = async (req, res) => {
    try {
        const tutors = await TutorProfile.getVerifiedTutors();

        return res.status(200).json({
            success: true,
            count: tutors.length,
            tutors
        });

    } catch (error) {
        console.error("Get Verified Tutors Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve verified tutors."
        });
    }
};

// =====================================
// GET ALL TUTORS (ADMIN)
// =====================================

exports.getAllTutors = async (req, res) => {
    try {
        const tutors = await TutorProfile.getAll();

        return res.status(200).json({
            success: true,
            count: tutors.length,
            tutors
        });

    } catch (error) {
        console.error("Get All Tutors Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve tutors."
        });
    }
};

// =====================================
// GET TUTOR PROFILE BY ID
// =====================================

exports.getTutorById = async (req, res) => {
    try {
        const tutorId = Number(req.params.id);

        if (!Number.isInteger(tutorId) || tutorId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tutor ID."
            });
        }

        const tutor = await TutorProfile.findById(tutorId);

        if (!tutor) {
            return res.status(404).json({
                success: false,
                message: "Tutor not found."
            });
        }

        const subjects = await TutorSubject.findByTutorId(tutorId);
        const availability = await TutorAvailability.findByTutorId(tutorId);

        return res.status(200).json({
            success: true,
            tutor,
            subjects,
            availability
        });

    } catch (error) {
        console.error("Get Tutor Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve tutor profile."
        });
    }
};

// =====================================
// UPDATE TUTOR PROFILE
// =====================================

exports.updateTutorProfile = async (req, res) => {
    try {
        const tutorId = Number(req.params.id);

        if (!Number.isInteger(tutorId) || tutorId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid tutor ID."
            });
        }

        const tutor = await TutorProfile.findById(tutorId);

        if (!tutor) {
            return res.status(404).json({
                success: false,
                message: "Tutor not found."
            });
        }

        const {
            bio,
            hourly_rate,
            education_level,
            verification_status
        } = req.body;

        const updateData = {};

        if (bio !== undefined) {
            updateData.bio = bio;
        }

        if (hourly_rate !== undefined) {
            if (hourly_rate === null || hourly_rate === "") {
                updateData.hourly_rate = null;
            } else {
                const rate = Number(hourly_rate);

                if (!Number.isFinite(rate) || rate < 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Hourly rate must be a valid non-negative number."
                    });
                }

                updateData.hourly_rate = rate;
            }
        }

        if (education_level !== undefined) {
            updateData.education_level = education_level;
        }

        if (verification_status !== undefined) {
            if (
                !["Pending", "Verified", "Rejected"].includes(
                    verification_status
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid verification status."
                });
            }

            updateData.verification_status = verification_status;
        }

        const updatedTutor = await TutorProfile.update(
            tutorId,
            updateData
        );

        return res.status(200).json({
            success: true,
            message: "Tutor profile updated successfully.",
            tutor: updatedTutor
        });

    } catch (error) {
        console.error("Update Tutor Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update tutor profile."
        });
    }
};

