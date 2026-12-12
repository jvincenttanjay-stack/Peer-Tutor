const { pool } = require("../config/db");

class Feedback {
    static async create(feedbackData) {
        const {
            session_id,
            student_id,
            rating,
            review_comment = null
        } = feedbackData;

        const [result] = await pool.execute(
            `INSERT INTO feedback
            (session_id, student_id, rating, review_comment)
            VALUES (?, ?, ?, ?)`,
            [session_id, student_id, rating, review_comment]
        );

        return this.findById(result.insertId);
    }

    static async findById(feedbackId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM feedback
             WHERE feedback_id = ?
             LIMIT 1`,
            [feedbackId]
        );

        return rows[0] || null;
    }

    static async findBySessionId(sessionId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM feedback
             WHERE session_id = ?
             LIMIT 1`,
            [sessionId]
        );

        return rows[0] || null;
    }

    static async findByStudentId(studentId) {
        const [rows] = await pool.execute(
            `SELECT
                f.*,
                u.full_name AS student_name,
                s.session_date
             FROM feedback f
             INNER JOIN students st ON f.student_id = st.student_id
             INNER JOIN users u ON st.user_id = u.user_id
             INNER JOIN sessions s ON f.session_id = s.session_id
             WHERE f.student_id = ?
             ORDER BY f.created_at DESC`,
            [studentId]
        );

        return rows;
    }

    static async getAll() {
        const [rows] = await pool.execute(
            `SELECT
                f.*,
                u.full_name AS student_name,
                s.session_date
             FROM feedback f
             INNER JOIN students st ON f.student_id = st.student_id
             INNER JOIN users u ON st.user_id = u.user_id
             INNER JOIN sessions s ON f.session_id = s.session_id
             ORDER BY f.created_at DESC`
        );

        return rows;
    }

    static async update(feedbackId, feedbackData) {
        const allowedFields = [
            "rating",
            "review_comment"
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (feedbackData[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(feedbackData[field]);
            }
        }

        if (fields.length === 0) {
            return this.findById(feedbackId);
        }

        values.push(feedbackId);

        await pool.execute(
            `UPDATE feedback
             SET ${fields.join(", ")}
             WHERE feedback_id = ?`,
            values
        );

        return this.findById(feedbackId);
    }

    static async delete(feedbackId) {
        const [result] = await pool.execute(
            `DELETE FROM feedback
             WHERE feedback_id = ?`,
            [feedbackId]
        );

        return result.affectedRows > 0;
    }
}

module.exports = Feedback;
