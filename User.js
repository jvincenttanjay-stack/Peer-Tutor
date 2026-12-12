const { pool } = require("../config/db");

class User {
    static async create(userData) {
        const {
            full_name,
            email,
            password_hash,
            role,
            profile_picture = null
        } = userData;

        const [result] = await pool.execute(
            `INSERT INTO users
            (full_name, email, password_hash, role, profile_picture)
            VALUES (?, ?, ?, ?, ?)`,
            [full_name, email, password_hash, role, profile_picture]
        );

        return this.findById(result.insertId);
    }

    // Used internally for authentication.
    // Includes password_hash for password verification.
    static async findByEmail(email) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM users
             WHERE email = ?
             LIMIT 1`,
            [email]
        );

        return rows[0] || null;
    }

    static async findById(userId) {
        const [rows] = await pool.execute(
            `SELECT
                user_id,
                full_name,
                email,
                role,
                profile_picture,
                created_at,
                updated_at
             FROM users
             WHERE user_id = ?
             LIMIT 1`,
            [userId]
        );

        return rows[0] || null;
    }

    static async getAll() {
        const [rows] = await pool.execute(
            `SELECT
                user_id,
                full_name,
                email,
                role,
                profile_picture,
                created_at,
                updated_at
             FROM users
             ORDER BY user_id DESC`
        );

        return rows;
    }

    static async update(userId, userData) {
        const allowedFields = [
            "full_name",
            "email",
            "profile_picture"
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (userData[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(userData[field]);
            }
        }

        if (fields.length === 0) {
            return this.findById(userId);
        }

        values.push(userId);

        await pool.execute(
            `UPDATE users
             SET ${fields.join(", ")}
             WHERE user_id = ?`,
            values
        );

        return this.findById(userId);
    }

    static async delete(userId) {
        const [result] = await pool.execute(
            `DELETE FROM users
             WHERE user_id = ?`,
            [userId]
        );

        return result.affectedRows > 0;
    }
}

module.exports = User;
