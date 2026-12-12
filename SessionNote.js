const { pool } = require("../config/db");

class SessionNote {
    static async create(noteData) {
        const {
            session_id,
            tutor_id,
            subject_difficulty = null,
            learning_progress = null,
            study_notes = null
        } = noteData;

        const [result] = await pool.execute(
            `INSERT INTO sessionnotes
            (session_id, tutor_id, subject_difficulty,
             learning_progress, study_notes)
            VALUES (?, ?, ?, ?, ?)`,
            [
                session_id,
                tutor_id,
                subject_difficulty,
                learning_progress,
                study_notes
            ]
        );

        return this.findById(result.insertId);
    }

    static async findById(noteId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM sessionnotes
             WHERE note_id = ?
             LIMIT 1`,
            [noteId]
        );

        return rows[0] || null;
    }

    static async findBySessionId(sessionId) {
        const [rows] = await pool.execute(
            `SELECT
                sn.*,
                u.full_name AS tutor_name
             FROM sessionnotes sn
             INNER JOIN tutorprofiles tp ON sn.tutor_id = tp.tutor_id
             INNER JOIN users u ON tp.user_id = u.user_id
             WHERE sn.session_id = ?
             ORDER BY sn.created_at DESC`,
            [sessionId]
        );

        return rows;
    }

    static async findByTutorId(tutorId) {
        const [rows] = await pool.execute(
            `SELECT
                sn.*,
                s.session_date,
                sub.subject_name,
                su.full_name AS student_name
             FROM sessionnotes sn
             INNER JOIN sessions s ON sn.session_id = s.session_id
             INNER JOIN subjects sub ON s.subject_id = sub.subject_id
             INNER JOIN students st ON s.student_id = st.student_id
             INNER JOIN users su ON st.user_id = su.user_id
             WHERE sn.tutor_id = ?
             ORDER BY sn.created_at DESC`,
            [tutorId]
        );

        return rows;
    }

    static async getAll() {
        const [rows] = await pool.execute(
            `SELECT
                sn.*,
                u.full_name AS tutor_name
             FROM sessionnotes sn
             INNER JOIN tutorprofiles tp ON sn.tutor_id = tp.tutor_id
             INNER JOIN users u ON tp.user_id = u.user_id
             ORDER BY sn.created_at DESC`
        );

        return rows;
    }

    static async update(noteId, noteData) {
        const allowedFields = [
            "subject_difficulty",
            "learning_progress",
            "study_notes"
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (noteData[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(noteData[field]);
            }
        }

        if (fields.length === 0) {
            return this.findById(noteId);
        }

        values.push(noteId);

        await pool.execute(
            `UPDATE sessionnotes
             SET ${fields.join(", ")}
             WHERE note_id = ?`,
            values
        );

        return this.findById(noteId);
    }

    static async delete(noteId) {
        const [result] = await pool.execute(
            `DELETE FROM sessionnotes
             WHERE note_id = ?`,
            [noteId]
        );

        return result.affectedRows > 0;
    }
}

module.exports = SessionNote;
