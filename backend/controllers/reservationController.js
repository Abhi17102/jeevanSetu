const pool = require('../config/db');

async function createReservation(req, res) {
  const client = await pool.connect();

  try {
    const { hospital_id, user_name, phone } = req.body;

    if (!hospital_id || !user_name || !phone) {
      return res.status(400).json({
        error: 'Missing required fields: hospital_id, user_name, phone',
      });
    }

    const hospitalResult = await client.query(
      'SELECT id, available_icu FROM hospitals WHERE id = $1',
      [hospital_id]
    );

    if (hospitalResult.rows.length === 0) {
      return res.status(404).json({ error: 'Hospital not found' });
    }

    const hospital = hospitalResult.rows[0];
    if (hospital.available_icu < 1) {
      return res.status(400).json({ error: 'No ICU beds available at this hospital' });
    }

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await client.query('BEGIN');

    await client.query(
      'UPDATE hospitals SET available_icu = available_icu - 1, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
      [hospital_id]
    );

    const insertResult = await client.query(
      `INSERT INTO reservations (hospital_id, bed_type, user_name, phone, expires_at, status)
       VALUES ($1, 'icu', $2, $3, $4, 'active')
       RETURNING *`,
      [hospital_id, user_name, phone, expiresAt]
    );

    await client.query('COMMIT');

    res.status(201).json({
      message: 'ICU bed reserved for 15 minutes',
      reservation: insertResult.rows[0],
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error creating reservation:', err);
    res.status(500).json({ error: 'Failed to create reservation' });
  } finally {
    client.release();
  }
}

module.exports = { createReservation };
