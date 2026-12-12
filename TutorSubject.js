
const { pool } = require("../config/db");

class TutorSubject {
    static async create(subjectData) {
        const {
            tutor_id,
            subject_id,
            proficiency_level = null,
            verification_status = "Pending"
        } = subjectData;

        const [result] = await pool.execute(
            `INSERT INTO tutorsubjects
            (tutor_id, subject_id, proficiency_level, verification_status)
            VALUES (?, ?, ?, ?)`,
            [
                tutor_id,
                subject_id,
                proficiency_level,
                verification_status
            ]
        );

        return this.findById(result.insertId);
    }

    static async findById(id) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM tutorsubjects
             WHERE tutor_subject_id = ?
             LIMIT 1`,
            [id]
        );

        return rows[0] || null;
    }

    // =====================================
    // GET ALL SUBJECTS REGISTERED BY TUTOR
    // =====================================

    static async findByTutorId(tutorId) {
        const [rows] = await pool.execute(
            `SELECT
                ts.*,
                s.subject_name
             FROM tutorsubjects ts
             INNER JOIN subjects s
                ON ts.subject_id = s.subject_id
             WHERE ts.tutor_id = ?
             ORDER BY s.subject_name ASC`,
            [tutorId]
        );

        return rows;
    }

    // =====================================
    // GET VERIFIED SUBJECTS OF A TUTOR
    // =====================================

    static async findVerifiedByTutorId(tutorId) {
        const [rows] = await pool.execute(
            `SELECT
                ts.*,
                s.subject_name
             FROM tutorsubjects ts
             INNER JOIN subjects s
                ON ts.subject_id = s.subject_id
             WHERE ts.tutor_id = ?
             AND ts.verification_status = 'Verified'
             ORDER BY s.subject_name ASC`,
            [tutorId]
        );

        return rows;
    }

    // =====================================
    // GET SUBJECT MAPPINGS BY SUBJECT ID
    // =====================================

    static async findBySubjectId(subjectId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM tutorsubjects
             WHERE subject_id = ?
             ORDER BY tutor_id ASC`,
            [subjectId]
        );

        return rows;
    }

    // =====================================
    // GET ALL TUTOR-SUBJECT MAPPINGS
    // =====================================

    static async getAll() {
        const [rows] = await pool.execute(
            `SELECT
                ts.*,
                s.subject_name
             FROM tutorsubjects ts
             INNER JOIN subjects s
                ON ts.subject_id = s.subject_id
             ORDER BY ts.tutor_id ASC, s.subject_name ASC`
        );

        return rows;
    }

    // =====================================
    // UPDATE TUTOR-SUBJECT MAPPING
    // =====================================

    static async update(id, subjectData) {
        const allowedFields = [
            "proficiency_level",
            "verification_status"
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (subjectData[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(subjectData[field]);
            }
        }

        if (fields.length === 0) {
            return this.findById(id);
        }

        values.push(id);

        await pool.execute(
            `UPDATE tutorsubjects
             SET ${fields.join(", ")}
             WHERE tutor_subject_id = ?`,
            values
        );

        return this.findById(id);
    }

    // =====================================
    // DELETE TUTOR-SUBJECT MAPPING
    // =====================================

    static async delete(id) {
        const [result] = await pool.execute(
            `DELETE FROM tutorsubjects
             WHERE tutor_subject_id = ?`,
            [id]
        );

        return result.affectedRows > 0;
    }
}

module.exports = TutorSubject;
