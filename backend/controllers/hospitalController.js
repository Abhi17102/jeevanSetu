const pool = require('../config/db');
const { rankHospitals } = require('../utils/ranking');
const { getPredictionStatus } = require('../utils/predictionLogic');
const { checkAndUpdateDisasterMode } = require('../utils/disasterLogic');

async function releaseExpiredReservations(client) {
  const result = await client.query(
    `UPDATE reservations SET status = 'expired' 
     WHERE status = 'active' AND expires_at < CURRENT_TIMESTAMP 
     RETURNING hospital_id, bed_type`
  );

  for (const row of result.rows) {
    if (row.bed_type === 'icu') {
      await client.query(
        'UPDATE hospitals SET available_icu = available_icu + 1, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
        [row.hospital_id]
      );
    }
  }
}

async function getHospitals(req, res) {
  const client = await pool.connect();
  try {
    await releaseExpiredReservations(client);
    await checkAndUpdateDisasterMode();

    const { latitude, longitude } = req.query;
    const userLat = latitude ? parseFloat(latitude) : null;
    const userLon = longitude ? parseFloat(longitude) : null;

    const result = await client.query('SELECT * FROM hospitals ORDER BY id');
    let hospitals = result.rows;

    hospitals = rankHospitals(hospitals, userLat, userLon);

    hospitals = hospitals.map((h) => {
      const prediction = getPredictionStatus(h);
      return {
        ...h,
        predictedShortage: prediction.predictedShortage,
        predictionMessage: prediction.message,
      };
    });

    const disasterResult = await client.query(
      "SELECT COUNT(*) as count FROM hospitals WHERE disaster_mode = true"
    );
    const disasterMode = parseInt(disasterResult.rows[0].count) > 0;

    res.json({
      hospitals,
      disasterMode,
    });
  } catch (err) {
    console.error('Error fetching hospitals:', err);
    res.status(500).json({ error: 'Failed to fetch hospitals' });
  } finally {
    client.release();
  }
}

async function getHospitalById(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM hospitals WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Hospital not found' });
    }

    const hospital = result.rows[0];
    const prediction = getPredictionStatus(hospital);

    res.json({
      ...hospital,
      predictedShortage: prediction.predictedShortage,
      predictionMessage: prediction.message,
    });
  } catch (err) {
    console.error('Error fetching hospital:', err);
    res.status(500).json({ error: 'Failed to fetch hospital' });
  }
}

module.exports = {
  getHospitals,
  getHospitalById,
  releaseExpiredReservations,
};
