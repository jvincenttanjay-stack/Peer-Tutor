const { pool } = require("../config/db");

class Recommendation {
    static async create(recommendationData) {
        const {
            student_id,
            tutor_id,
            subject_id,
            match_score = null,
            reason = null
        } = recommendationData;

        const [result] = await pool.execute(
            `INSERT INTO recommendations
            (student_id, tutor_id, subject_id, match_score, reason)
            VALUES (?, ?, ?, ?, ?)`,
            [student_id, tutor_id, subject_id, match_score, reason]
        );

        return this.findById(result.insertId);
    }

    static async findById(recommendationId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM recommendations
             WHERE recommendation_id = ?
             LIMIT 1`,
            [recommendationId]
        );

        return rows[0] || null;
    }

    static async findByStudentId(studentId) {
        const [rows] = await pool.execute(
            `SELECT
                r.*,
                u.full_name AS tutor_name,
                u.email AS tutor_email,
                u.profile_picture,
                tp.bio,
                tp.hourly_rate,
                tp.education_level,
                tp.verification_status,
                sub.subject_name
             FROM recommendations r
             INNER JOIN tutorprofiles tp ON r.tutor_id = tp.tutor_id
             INNER JOIN users u ON tp.user_id = u.user_id
             INNER JOIN subjects sub ON r.subject_id = sub.subject_id
             WHERE r.student_id = ?
             ORDER BY r.match_score DESC, r.created_at DESC`,
            [studentId]
        );

        return rows;
    }

    static async getAll() {
        const [rows] = await pool.execute(
            `SELECT
                r.*,
                su.full_name AS student_name,
                tu.full_name AS tutor_name,
                sub.subject_name
             FROM recommendations r
             INNER JOIN students st ON r.student_id = st.student_id
             INNER JOIN users su ON st.user_id = su.user_id
             INNER JOIN tutorprofiles tp ON r.tutor_id = tp.tutor_id
             INNER JOIN users tu ON tp.user_id = tu.user_id
             INNER JOIN subjects sub ON r.subject_id = sub.subject_id
             ORDER BY r.created_at DESC`
        );

        return rows;
    }

    static async update(recommendationId, recommendationData) {
        const allowedFields = [
            "student_id",
            "tutor_id",
            "subject_id",
            "match_score",
            "reason"
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (recommendationData[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(recommendationData[field]);
            }
        }

        if (fields.length === 0) {
            return this.findById(recommendationId);
        }

        values.push(recommendationId);

        await pool.execute(
            `UPDATE recommendations
             SET ${fields.join(", ")}
             WHERE recommendation_id = ?`,
            values
        );

        return this.findById(recommendationId);
    }

    static async delete(recommendationId) {
        const [result] = await pool.execute(
            `DELETE FROM recommendations
             WHERE recommendation_id = ?`,
            [recommendationId]
        );

        return result.affectedRows > 0;
    }
}

module.exports = Recommendation;
