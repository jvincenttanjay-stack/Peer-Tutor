const User = require("../models/User");
const Student = require("../models/Student");
const TutorProfile = require("../models/TutorProfile");

// =====================================
// GET LOGGED-IN USER PROFILE
// =====================================

exports.getMyProfile = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User account not found."
            });
        }

        let profile = null;

        if (user.role === "Student") {
            profile = await Student.findByUserId(userId);
        }

        if (user.role === "Tutor") {
            profile = await TutorProfile.findByUserId(userId);
        }

        return res.status(200).json({
            success: true,
            user,
            profile
        });

    } catch (error) {
        console.error("Get Profile Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve profile."
        });
    }
};

// =====================================
// UPDATE LOGGED-IN USER PROFILE
// =====================================

exports.updateMyProfile = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const {
            full_name,
            profile_picture,
            grade_level,
            learning_goals,
            bio,
            hourly_rate,
            education_level
        } = req.body;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User account not found."
            });
        }

        const userData = {};

        if (full_name !== undefined) {
            if (typeof full_name !== "string" || !full_name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Full name must be a valid text value."
                });
            }

            if (full_name.trim().length > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Full name must not exceed 100 characters."
                });
            }

            userData.full_name = full_name.trim();
        }

        if (profile_picture !== undefined) {
            if (
                profile_picture !== null &&
                (typeof profile_picture !== "string" ||
                profile_picture.length > 255)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid profile picture path."
                });
            }

            userData.profile_picture = profile_picture;
        }

        if (Object.keys(userData).length > 0) {
            await User.update(userId, userData);
        }

        let profile = null;

        if (user.role === "Student") {
            const existingProfile = await Student.findByUserId(userId);

            if (!existingProfile) {
                return res.status(404).json({
                    success: false,
                    message: "Student profile not found."
                });
            }

            const studentData = {};

            if (grade_level !== undefined) {
                studentData.grade_level = grade_level;
            }

            if (learning_goals !== undefined) {
                studentData.learning_goals = learning_goals;
            }

            if (Object.keys(studentData).length > 0) {
                profile = await Student.update(
                    existingProfile.student_id,
                    studentData
                );
            } else {
                profile = existingProfile;
            }
        }

        if (user.role === "Tutor") {
            const existingProfile = await TutorProfile.findByUserId(userId);

            if (!existingProfile) {
                return res.status(404).json({
                    success: false,
                    message: "Tutor profile not found."
                });
            }

            const tutorData = {};

            if (bio !== undefined) {
                tutorData.bio = bio;
            }

            if (hourly_rate !== undefined) {
                if (hourly_rate === null || hourly_rate === "") {
                    tutorData.hourly_rate = null;
                } else {
                    const rate = Number(hourly_rate);

                    if (!Number.isFinite(rate) || rate < 0) {
                        return res.status(400).json({
                            success: false,
                            message: "Hourly rate must be a valid non-negative number."
                        });
                    }

                    tutorData.hourly_rate = rate;
                }
            }

            if (education_level !== undefined) {
                tutorData.education_level = education_level;
            }

            if (Object.keys(tutorData).length > 0) {
                profile = await TutorProfile.update(
                    existingProfile.tutor_id,
                    tutorData
                );
            } else {
                profile = existingProfile;
            }
        }

        const updatedUser = await User.findById(userId);

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            user: updatedUser,
            profile
        });

    } catch (error) {
        console.error("Update Profile Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update profile."
        });
    }
};
