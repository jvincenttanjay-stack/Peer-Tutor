const { pool } = require("../config/db");

class TutorAvailability {
    static async create(availabilityData) {
        const {
            tutor_id,
            day_of_week,
            start_time,
            end_time,
            status = "Available"
        } = availabilityData;

        const [result] = await pool.execute(
            `INSERT INTO tutoravailability
            (tutor_id, day_of_week, start_time, end_time, status)
            VALUES (?, ?, ?, ?, ?)`,
            [
                tutor_id,
                day_of_week,
                start_time,
                end_time,
                status
            ]
        );

        return this.findById(result.insertId);
    }

    static async findById(availabilityId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM tutoravailability
             WHERE availability_id = ?
             LIMIT 1`,
            [availabilityId]
        );

        return rows[0] || null;
    }

    static async findByTutorId(tutorId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM tutoravailability
             WHERE tutor_id = ?
             ORDER BY
                FIELD(day_of_week,
                    'Monday',
                    'Tuesday',
                    'Wednesday',
                    'Thursday',
                    'Friday',
                    'Saturday',
                    'Sunday'
                ),
                start_time ASC`,
            [tutorId]
        );

        return rows;
    }

    static async findAvailableByTutorId(tutorId) {
        const [rows] = await pool.execute(
            `SELECT *
             FROM tutoravailability
             WHERE tutor_id = ?
             AND status = 'Available'
             ORDER BY day_of_week ASC, start_time ASC`,
            [tutorId]
        );

        return rows;
    }

    static async getAll() {
        const [rows] = await pool.execute(
            `SELECT *
             FROM tutoravailability
             ORDER BY tutor_id ASC, day_of_week ASC, start_time ASC`
        );

        return rows;
    }

    static async update(availabilityId, availabilityData) {
        const allowedFields = [
            "day_of_week",
            "start_time",
            "end_time",
            "status"
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (availabilityData[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(availabilityData[field]);
            }
        }

        if (fields.length === 0) {
            return this.findById(availabilityId);
        }

        values.push(availabilityId);

        await pool.execute(
            `UPDATE tutoravailability
             SET ${fields.join(", ")}
             WHERE availability_id = ?`,
            values
        );

        return this.findById(availabilityId);
    }

    static async delete(availabilityId) {
        const [result] = await pool.execute(
            `DELETE FROM tutoravailability
             WHERE availability_id = ?`,
            [availabilityId]
        );

        return result.affectedRows > 0;
    }
}

module.exports = TutorAvailability;
