const { pool } = require("../config/db");

class TutorProfile {
    static async create(tutorData) {
        const {
            user_id,
            bio = null,
            hourly_rate = null,
            education_level = null,
            verification_status = "Pending"
        } = tutorData;

        const [result] = await pool.execute(
            `INSERT INTO tutorprofiles
            (user_id, bio, hourly_rate, education_level, verification_status)
            VALUES (?, ?, ?, ?, ?)`,
            [user_id, bio, hourly_rate, education_level, verification_status]
        );

        return this.findById(result.insertId);
    }

    static async findById(tutorId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM tutorprofiles
             WHERE tutor_id = ?
             LIMIT 1`,
            [tutorId]
        );

        return rows[0] || null;
    }

    static async findByUserId(userId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM tutorprofiles
             WHERE user_id = ?
             LIMIT 1`,
            [userId]
        );

        return rows[0] || null;
    }

    static async getAll() {
        const [rows] = await pool.execute(
            `SELECT
                tp.*,
                u.full_name,
                u.email,
                u.profile_picture
             FROM tutorprofiles tp
             INNER JOIN users u ON tp.user_id = u.user_id
             ORDER BY tp.tutor_id DESC`
        );

        return rows;
    }

    static async getVerifiedTutors() {
        const [rows] = await pool.execute(
            `SELECT
                tp.*,
                u.full_name,
                u.email,
                u.profile_picture
             FROM tutorprofiles tp
             INNER JOIN users u ON tp.user_id = u.user_id
             WHERE tp.verification_status = 'Verified'
             ORDER BY tp.tutor_id DESC`
        );

        return rows;
    }

    static async update(tutorId, tutorData) {
        const allowedFields = [
            "bio",
            "hourly_rate",
            "education_level",
            "verification_status"
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (tutorData[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(tutorData[field]);
            }
        }

        if (fields.length === 0) {
            return this.findById(tutorId);
        }

        values.push(tutorId);

        await pool.execute(
            `UPDATE tutorprofiles
             SET ${fields.join(", ")}
             WHERE tutor_id = ?`,
            values
        );

        return this.findById(tutorId);
    }

    static async delete(tutorId) {
        const [result] = await pool.execute(
            `DELETE FROM tutorprofiles
             WHERE tutor_id = ?`,
            [tutorId]
        );

        return result.affectedRows > 0;
    }
}

module.exports = TutorProfile;
