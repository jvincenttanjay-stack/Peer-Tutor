const { pool } = require("../config/db");

class Student {
    static async create(studentData) {
        const {
            user_id,
            grade_level = null,
            learning_goals = null
        } = studentData;

        const [result] = await pool.execute(
            `INSERT INTO students
            (user_id, grade_level, learning_goals)
            VALUES (?, ?, ?)`,
            [user_id, grade_level, learning_goals]
        );

        return this.findById(result.insertId);
    }

    static async findById(studentId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM students
             WHERE student_id = ?
             LIMIT 1`,
            [studentId]
        );

        return rows[0] || null;
    }

    static async findByUserId(userId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM students
             WHERE user_id = ?
             LIMIT 1`,
            [userId]
        );

        return rows[0] || null;
    }

    static async getAll() {
        const [rows] = await pool.execute(
            `SELECT
                s.student_id,
                s.user_id,
                s.grade_level,
                s.learning_goals,
                s.created_at,
                s.updated_at,
                u.full_name,
                u.email,
                u.profile_picture
             FROM students s
             INNER JOIN users u ON s.user_id = u.user_id
             ORDER BY s.student_id DESC`
        );

        return rows;
    }

    static async update(studentId, studentData) {
        const allowedFields = [
            "grade_level",
            "learning_goals"
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (studentData[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(studentData[field]);
            }
        }

        if (fields.length === 0) {
            return this.findById(studentId);
        }

        values.push(studentId);

        await pool.execute(
            `UPDATE students
             SET ${fields.join(", ")}
             WHERE student_id = ?`,
            values
        );

        return this.findById(studentId);
    }

    static async delete(studentId) {
        const [result] = await pool.execute(
            `DELETE FROM students
             WHERE student_id = ?`,
            [studentId]
        );

        return result.affectedRows > 0;
    }
}

module.exports = Student;
