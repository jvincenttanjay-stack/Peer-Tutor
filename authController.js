const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Student = require("../models/Student");
const TutorProfile = require("../models/TutorProfile");

// =====================================
// REGISTER STUDENT OR TUTOR
// =====================================

exports.register = async (req, res) => {
    try {
        const {
            full_name,
            email,
            password,
            role,
            grade_level,
            learning_goals,
            bio,
            hourly_rate,
            education_level,
            profile_picture
        } = req.body;

        if (!full_name || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Full name, email, password, and role are required."
            });
        }

        if (full_name.trim().length > 100) {
            return res.status(400).json({
                success: false,
                message: "Full name must not exceed 100 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedRole = role.trim();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long."
            });
        }

        if (!["Student", "Tutor"].includes(normalizedRole)) {
            return res.status(400).json({
                success: false,
                message: "Registration is only available for Students and Tutors."
            });
        }

        if (profile_picture && profile_picture.length > 255) {
            return res.status(400).json({
                success: false,
                message: "Profile picture path is too long."
            });
        }

        const existingUser = await User.findByEmail(normalizedEmail);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email address is already registered."
            });
        }

        const password_hash = await bcrypt.hash(password, 12);

        let newUser;

        try {
            newUser = await User.create({
                full_name: full_name.trim(),
                email: normalizedEmail,
                password_hash,
                role: normalizedRole,
                profile_picture: profile_picture || null
            });

            if (normalizedRole === "Student") {
                await Student.create({
                    user_id: newUser.user_id,
                    grade_level: grade_level || null,
                    learning_goals: learning_goals || null
                });
            }

            if (normalizedRole === "Tutor") {
                await TutorProfile.create({
                    user_id: newUser.user_id,
                    bio: bio || null,
                    hourly_rate: hourly_rate || null,
                    education_level: education_level || null,
                    verification_status: "Pending"
                });
            }
        } catch (error) {
            if (newUser && newUser.user_id) {
                try {
                    await User.delete(newUser.user_id);
                } catch (cleanupError) {
                    console.error(
                        "Registration cleanup failed:",
                        cleanupError.message
                    );
                }
            }

            throw error;
        }

        return res.status(201).json({
            success: true,
            message: `${normalizedRole} account created successfully.`,
            user: newUser
        });

    } catch (error) {
        console.error("Registration Error:", error.message);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Email address is already registered."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to register account. Please try again."
        });
    }
};

// =====================================
// LOGIN USER
// =====================================

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "Authentication configuration is missing."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findByEmail(normalizedEmail);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                user_id: user.user_id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "7d"
            }
        );

        const userProfile = {
            user_id: user.user_id,
            full_name: user.full_name,
            email: user.email,
            role: user.role,
            profile_picture: user.profile_picture
        };

        let profile = null;

        if (user.role === "Student") {
            profile = await Student.findByUserId(user.user_id);
        }

        if (user.role === "Tutor") {
            profile = await TutorProfile.findByUserId(user.user_id);
        }

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            user: userProfile,
            profile
        });

    } catch (error) {
        console.error("Login Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to log in. Please try again."
        });
    }
};
