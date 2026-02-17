/**
 * Rule-based AI prediction for resource shortage
 * Triggers when: ICU occupancy > 70% AND any blood group stock < 30%
 * (Stock < 30% = less than 30 units, or < 30% of max stock in that hospital)
 */

const BLOOD_KEYS = ['blood_a_pos', 'blood_a_neg', 'blood_b_pos', 'blood_b_neg', 'blood_o_pos', 'blood_o_neg', 'blood_ab_pos', 'blood_ab_neg'];

function getPredictionStatus(hospital) {
  const totalIcu = parseInt(hospital.total_icu) || 0;
  const availableIcu = parseInt(hospital.available_icu) || 0;
  const occupiedIcu = totalIcu - availableIcu;
  const icuOccupancyPercent = totalIcu > 0 ? (occupiedIcu / totalIcu) * 100 : 0;

  let anyBloodLow = false;
  const maxBloodInHospital = Math.max(...BLOOD_KEYS.map((k) => parseInt(hospital[k]) || 0), 1);

  for (const key of BLOOD_KEYS) {
    const stock = parseInt(hospital[key]) || 0;
    const stockPercent = maxBloodInHospital > 0 ? (stock / maxBloodInHospital) * 100 : 0;
    if (stockPercent < 30 || stock < 30) {
      anyBloodLow = true;
      break;
    }
  }

  const predictedShortage = icuOccupancyPercent > 70 && anyBloodLow;

  return {
    predictedShortage,
    icuOccupancyPercent,
    message: predictedShortage ? '⚠ Predicted Resource Shortage Soon' : null,
  };
}

module.exports = { getPredictionStatus };
