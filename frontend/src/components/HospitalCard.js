import React, { useState } from 'react';
import { createReservation } from '../services/api';
import './HospitalCard.css';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const BLOOD_KEYS = ['blood_a_pos', 'blood_a_neg', 'blood_b_pos', 'blood_b_neg', 'blood_o_pos', 'blood_o_neg', 'blood_ab_pos', 'blood_ab_neg'];

function HospitalCard({ hospital, rank }) {
  const [showReserve, setShowReserve] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const totalIcu = parseInt(hospital.total_icu) || 0;
  const availableIcu = parseInt(hospital.available_icu) || 0;
  const icuPct = totalIcu > 0 ? Math.round((availableIcu / totalIcu) * 100) : 0;

  const totalGeneral = parseInt(hospital.total_general) || 0;
  const availableGeneral = parseInt(hospital.available_general) || 0;

  const handleReserve = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await createReservation(hospital.id, name, phone);
      setMessage({ type: 'success', text: 'ICU bed reserved for 15 minutes!' });
      setName('');
      setPhone('');
      setShowReserve(false);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Reservation failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`hospital-card ${hospital.disaster_mode ? 'hospital-card--critical' : ''}`}>
      <div className="hospital-card-header">
        <span className="hospital-rank">#{rank}</span>
        <h3>{hospital.name}</h3>
        {hospital.predictedShortage && (
          <span className="prediction-badge">⚠ Predicted Resource Shortage Soon</span>
        )}
      </div>

      <div className="hospital-address">{hospital.address}</div>

      <div className="hospital-stats">
        <div className="stat">
          <span className="stat-label">ICU Beds</span>
          <span className={`stat-value ${icuPct >= 50 ? 'stat-value--good' : icuPct >= 20 ? 'stat-value--warn' : 'stat-value--bad'}`}>
            {availableIcu} / {totalIcu}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">General Beds</span>
          <span className="stat-value">{availableGeneral} / {totalGeneral}</span>
        </div>
      </div>

      <div className="blood-grid">
        {BLOOD_GROUPS.map((bg, i) => (
          <div key={bg} className="blood-item">
            <span className="blood-type">{bg}</span>
            <span className="blood-count">{parseInt(hospital[BLOOD_KEYS[i]]) || 0}</span>
          </div>
        ))}
      </div>

      {availableIcu > 0 && (
        <div className="hospital-actions">
          {!showReserve ? (
            <button className="btn btn-primary" onClick={() => setShowReserve(true)}>
              Reserve ICU Bed
            </button>
          ) : (
            <form className="reserve-form" onSubmit={handleReserve}>
              <input
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                type="tel"
                placeholder="Phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              <div className="reserve-buttons">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Reserving...' : 'Confirm'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowReserve(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {message && (
        <div className={`message message--${message.type}`}>{message.text}</div>
      )}
    </div>
  );
}

export default HospitalCard;
