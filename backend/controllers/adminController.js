const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

async function login(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const result = await pool.query(
      'SELECT id, username, password_hash FROM admin WHERE username = $1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const admin = result.rows[0];
    const validPassword = await bcrypt.compare(password, admin.password_hash);

    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: admin.id },
      process.env.JWT_SECRET || 'jeevansetu-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      token,
      username: admin.username,
      expiresIn: '24h',
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
}

async function addHospital(req, res) {
  try {
    const {
      name,
      address,
      latitude,
      longitude,
      total_icu,
      available_icu,
      total_general,
      available_general,
      blood_a_pos,
      blood_a_neg,
      blood_b_pos,
      blood_b_neg,
      blood_o_pos,
      blood_o_neg,
      blood_ab_pos,
      blood_ab_neg,
    } = req.body;

    const result = await pool.query(
      `INSERT INTO hospitals (
        name, address, latitude, longitude,
        total_icu, available_icu, total_general, available_general,
        blood_a_pos, blood_a_neg, blood_b_pos, blood_b_neg,
        blood_o_pos, blood_o_neg, blood_ab_pos, blood_ab_neg
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING *`,
      [
        name,
        address,
        latitude,
        longitude,
        total_icu || 0,
        available_icu || 0,
        total_general || 0,
        available_general || 0,
        blood_a_pos || 0,
        blood_a_neg || 0,
        blood_b_pos || 0,
        blood_b_neg || 0,
        blood_o_pos || 0,
        blood_o_neg || 0,
        blood_ab_pos || 0,
        blood_ab_neg || 0,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error adding hospital:', err);
    res.status(500).json({ error: 'Failed to add hospital' });
  }
}

async function updateHospital(req, res) {
  try {
    const { id } = req.params;
    const body = req.body;

    const allowed = [
      'name', 'address', 'latitude', 'longitude',
      'total_icu', 'available_icu', 'total_general', 'available_general',
      'blood_a_pos', 'blood_a_neg', 'blood_b_pos', 'blood_b_neg',
      'blood_o_pos', 'blood_o_neg', 'blood_ab_pos', 'blood_ab_neg',
      'disaster_mode',
    ];

    const updates = [];
    const values = [];
    let idx = 1;

    for (const key of allowed) {
      if (body[key] !== undefined) {
        updates.push(`${key} = $${idx}`);
        values.push(body[key]);
        idx++;
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const result = await pool.query(
      `UPDATE hospitals SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Hospital not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating hospital:', err);
    res.status(500).json({ error: 'Failed to update hospital' });
  }
}

async function getAnalytics(req, res) {
  try {
    const hospitalsResult = await pool.query('SELECT * FROM hospitals');
    const hospitals = hospitalsResult.rows;

    const totalIcu = hospitals.reduce((s, h) => s + (parseInt(h.total_icu) || 0), 0);
    const availableIcu = hospitals.reduce((s, h) => s + (parseInt(h.available_icu) || 0), 0);
    const occupiedIcu = totalIcu - availableIcu;
    const icuOccupancyPercent = totalIcu > 0 ? (occupiedIcu / totalIcu) * 100 : 0;

    const bloodKeys = ['blood_a_pos', 'blood_a_neg', 'blood_b_pos', 'blood_b_neg', 'blood_o_pos', 'blood_o_neg', 'blood_ab_pos', 'blood_ab_neg'];
    const bloodDistribution = bloodKeys.map((key) => {
      const total = hospitals.reduce((s, h) => s + (parseInt(h[key]) || 0), 0);
      return { type: key.replace('blood_', '').toUpperCase(), count: total };
    });

    const reservationsResult = await pool.query(
      "SELECT COUNT(*) as count FROM reservations WHERE status = 'active'"
    );
    const activeReservations = parseInt(reservationsResult.rows[0].count);

    res.json({
      icuOccupancyPercent,
      bloodDistribution,
      activeReservations,
      hospitalCount: hospitals.length,
    });
  } catch (err) {
    console.error('Error fetching analytics:', err);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
}

module.exports = {
  login,
  addHospital,
  updateHospital,
  getAnalytics,
};
