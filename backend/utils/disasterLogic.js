/**
 * Disaster mode auto-trigger logic
 * Activates when available ICU beds < 20% of total ICU capacity
 */

const pool = require('../config/db');

async function checkAndUpdateDisasterMode() {
  const client = await pool.connect();
  try {
    const result = await client.query(`
      SELECT id, total_icu, available_icu, disaster_mode
      FROM hospitals
    `);

    for (const hospital of result.rows) {
      const totalIcu = parseInt(hospital.total_icu) || 0;
      const availableIcu = parseInt(hospital.available_icu) || 0;

      if (totalIcu === 0) continue;

      const availabilityPercent = (availableIcu / totalIcu) * 100;
      const shouldBeDisasterMode = availabilityPercent < 20;
      const isDisasterMode = hospital.disaster_mode;

      if (shouldBeDisasterMode !== isDisasterMode) {
        await client.query(
          'UPDATE hospitals SET disaster_mode = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
          [shouldBeDisasterMode, hospital.id]
        );
      }
    }
  } finally {
    client.release();
  }
}

module.exports = { checkAndUpdateDisasterMode };
