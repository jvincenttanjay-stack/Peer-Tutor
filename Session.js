const { pool } = require("../config/db");

class Session {
    static async create(sessionData) {
        const {
            student_id,
            tutor_id,
            subject_id,
            session_date,
            start_time,
            end_time,
            status = "Pending",
            meeting_type = "Online"
        } = sessionData;

        const [result] = await pool.execute(
            `INSERT INTO sessions
            (student_id, tutor_id, subject_id, session_date,
             start_time, end_time, status, meeting_type)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                student_id,
                tutor_id,
                subject_id,
                session_date,
                start_time,
                end_time,
                status,
                meeting_type
            ]
        );

        return this.findById(result.insertId);
    }

    static async findById(sessionId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM sessions
             WHERE session_id = ?
             LIMIT 1`,
            [sessionId]
        );

        return rows[0] || null;
    }

    static async getAll() {
        const [rows] = await pool.execute(
            `SELECT
                s.*,
                su.full_name AS student_name,
                tu.full_name AS tutor_name,
                sub.subject_name
             FROM sessions s
             INNER JOIN students st ON s.student_id = st.student_id
             INNER JOIN users su ON st.user_id = su.user_id
             INNER JOIN tutorprofiles tp ON s.tutor_id = tp.tutor_id
             INNER JOIN users tu ON tp.user_id = tu.user_id
             INNER JOIN subjects sub ON s.subject_id = sub.subject_id
             ORDER BY s.session_date DESC, s.start_time DESC`
        );

        return rows;
    }

    static async findByStudentId(studentId) {
        const [rows] = await pool.execute(
            `SELECT
                s.*,
                tu.full_name AS tutor_name,
                sub.subject_name
             FROM sessions s
             INNER JOIN tutorprofiles tp ON s.tutor_id = tp.tutor_id
             INNER JOIN users tu ON tp.user_id = tu.user_id
             INNER JOIN subjects sub ON s.subject_id = sub.subject_id
             WHERE s.student_id = ?
             ORDER BY s.session_date DESC`,
            [studentId]
        );

        return rows;
    }

    static async findByTutorId(tutorId) {
        const [rows] = await pool.execute(
            `SELECT
                s.*,
                su.full_name AS student_name,
                sub.subject_name
             FROM sessions s
             INNER JOIN students st ON s.student_id = st.student_id
             INNER JOIN users su ON st.user_id = su.user_id
             INNER JOIN subjects sub ON s.subject_id = sub.subject_id
             WHERE s.tutor_id = ?
             ORDER BY s.session_date DESC`,
            [tutorId]
        );

        return rows;
    }

    static async update(sessionId, sessionData) {
        const allowedFields = [
            "student_id",
            "tutor_id",
            "subject_id",
            "session_date",
            "start_time",
            "end_time",
            "status",
            "meeting_type"
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (sessionData[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(sessionData[field]);
            }
        }

        if (fields.length === 0) {
            return this.findById(sessionId);
        }

        values.push(sessionId);

        await pool.execute(
            `UPDATE sessions
             SET ${fields.join(", ")}
             WHERE session_id = ?`,
            values
        );

        return this.findById(sessionId);
    }

    static async delete(sessionId) {
        const [result] = await pool.execute(
            `DELETE FROM sessions
             WHERE session_id = ?`,
            [sessionId]
        );

        return result.affectedRows > 0;
    }
}

module.exports = Session;
