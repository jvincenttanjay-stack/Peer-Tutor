const { pool } = require("../config/db");

class StudentLearningNeed {
    static async create(needData) {
        const {
            student_id,
            subject_id,
            difficulty_level = null,
            learning_goals = null,
            preferred_learning_style = null
        } = needData;

        const [result] = await pool.execute(
            `INSERT INTO studentlearningneeds
            (student_id, subject_id, difficulty_level,
             learning_goals, preferred_learning_style)
            VALUES (?, ?, ?, ?, ?)`,
            [
                student_id,
                subject_id,
                difficulty_level,
                learning_goals,
                preferred_learning_style
            ]
        );

        return this.findById(result.insertId);
    }

    static async findById(needId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM studentlearningneeds
             WHERE learning_need_id = ?
             LIMIT 1`,
            [needId]
        );

        return rows[0] || null;
    }

    static async findByStudentId(studentId) {
        const [rows] = await pool.execute(
            `SELECT
                sln.*,
                sub.subject_name
             FROM studentlearningneeds sln
             INNER JOIN subjects sub
                ON sln.subject_id = sub.subject_id
             WHERE sln.student_id = ?
             ORDER BY sln.created_at DESC`,
            [studentId]
        );

        return rows;
    }

    static async findBySubjectId(subjectId) {
        const [rows] = await pool.execute(
            `SELECT
                sln.*,
                u.full_name AS student_name
             FROM studentlearningneeds sln
             INNER JOIN students sp
                ON sln.student_id = sp.student_id
             INNER JOIN users u
                ON sp.user_id = u.user_id
             WHERE sln.subject_id = ?
             ORDER BY sln.created_at DESC`,
            [subjectId]
        );

        return rows;
    }

    static async getAll() {
        const [rows] = await pool.execute(
            `SELECT
                sln.*,
                sub.subject_name,
                u.full_name AS student_name
             FROM studentlearningneeds sln
             INNER JOIN subjects sub
                ON sln.subject_id = sub.subject_id
             INNER JOIN students sp
                ON sln.student_id = sp.student_id
             INNER JOIN users u
                ON sp.user_id = u.user_id
             ORDER BY sln.created_at DESC`
        );

        return rows;
    }

    static async update(needId, needData) {
        const allowedFields = [
            "difficulty_level",
            "learning_goals",
            "preferred_learning_style"
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (needData[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(needData[field]);
            }
        }

        if (fields.length === 0) {
            return this.findById(needId);
        }

        values.push(needId);

        await pool.execute(
            `UPDATE studentlearningneeds
             SET ${fields.join(", ")}
             WHERE learning_need_id = ?`,
            values
        );

        return this.findById(needId);
    }

    static async delete(needId) {
        const [result] = await pool.execute(
            `DELETE FROM studentlearningneeds
             WHERE learning_need_id = ?`,
            [needId]
        );

        return result.affectedRows > 0;
    }
}

module.exports = StudentLearningNeed;

