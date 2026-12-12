const { pool } = require("../config/db");

class Subject {
    static async create(subjectData) {
        const {
            subject_name,
            description = null
        } = subjectData;

        const [result] = await pool.execute(
            `INSERT INTO subjects
            (subject_name, description)
            VALUES (?, ?)`,
            [subject_name, description]
        );

        return this.findById(result.insertId);
    }

    static async findById(subjectId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM subjects
             WHERE subject_id = ?
             LIMIT 1`,
            [subjectId]
        );

        return rows[0] || null;
    }

    static async findByName(subjectName) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM subjects
             WHERE subject_name = ?
             LIMIT 1`,
            [subjectName]
        );

        return rows[0] || null;
    }

    static async getAll() {
        const [rows] = await pool.execute(
            `SELECT *
             FROM subjects
             ORDER BY subject_name ASC`
        );

        return rows;
    }

    static async update(subjectId, subjectData) {
        const allowedFields = [
            "subject_name",
            "description"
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
            return this.findById(subjectId);
        }

        values.push(subjectId);

        await pool.execute(
            `UPDATE subjects
             SET ${fields.join(", ")}
             WHERE subject_id = ?`,
            values
        );

        return this.findById(subjectId);
    }

    static async delete(subjectId) {
        const [result] = await pool.execute(
            `DELETE FROM subjects
             WHERE subject_id = ?`,
            [subjectId]
        );

        return result.affectedRows > 0;
    }
}

module.exports = Subject;
