/**
 * Smart hospital ranking based on:
 * 1. ICU availability
 * 2. Blood availability
 * 3. Distance (Haversine formula)
 */

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}

function rankHospitals(hospitals, userLat, userLon) {
  const bloodKeys = ['blood_a_pos', 'blood_a_neg', 'blood_b_pos', 'blood_b_neg', 'blood_o_pos', 'blood_o_neg', 'blood_ab_pos', 'blood_ab_neg'];

  return hospitals
    .map((h) => {
      const totalIcu = parseInt(h.total_icu) || 0;
      const availableIcu = parseInt(h.available_icu) || 0;
      const icuScore = totalIcu > 0 ? (availableIcu / totalIcu) * 100 : 0;

      const totalBlood = bloodKeys.reduce((sum, k) => sum + (parseInt(h[k]) || 0), 0);
      const bloodScore = Math.min(100, totalBlood); // Simple scoring

      const distance = userLat && userLon
        ? calculateDistance(parseFloat(h.latitude), parseFloat(h.longitude), userLat, userLon)
        : 0;
      const distanceScore = distance === 0 ? 100 : Math.max(0, 100 - distance * 2);

      const rankScore = icuScore * 0.4 + bloodScore * 0.35 + distanceScore * 0.25;

      return {
        ...h,
        rankScore,
        distance: distance.toFixed(2),
      };
    })
    .sort((a, b) => b.rankScore - a.rankScore);
}

module.exports = { rankHospitals, calculateDistance };
