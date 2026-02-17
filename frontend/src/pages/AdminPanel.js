import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import AnalyticsChart from '../components/AnalyticsChart';
import MapView from '../components/MapView';
import {
  fetchHospitals,
  fetchAnalytics,
  addHospital,
  updateHospital,
} from '../services/api';
import './AdminPanel.css';

const BLOOD_KEYS = ['blood_a_pos', 'blood_a_neg', 'blood_b_pos', 'blood_b_neg', 'blood_o_pos', 'blood_o_neg', 'blood_ab_pos', 'blood_ab_neg'];

function AdminPanel() {
  const navigate = useNavigate();
  const token = localStorage.getItem('adminToken');
  const [tab, setTab] = useState('analytics');
  const [hospitals, setHospitals] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: '',
    address: '',
    latitude: '',
    longitude: '',
    total_icu: '',
    available_icu: '',
    total_general: '',
    available_general: '',
    ...Object.fromEntries(BLOOD_KEYS.map((k) => [k, ''])),
  });
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState(null);

  const loadData = useCallback(async () => {
    if (!token) return;
    try {
      const [hRes, aRes] = await Promise.all([
        fetchHospitals(),
        fetchAnalytics(token),
      ]);
      setHospitals(hRes.data.hospitals || []);
      setAnalytics(aRes.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('adminToken');
        navigate('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  }, [token, navigate]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [loadData]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  const handleAddHospital = async (e) => {
    e.preventDefault();
    setMessage(null);
    try {
      const payload = {
        name: form.name,
        address: form.address,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        total_icu: parseInt(form.total_icu) || 0,
        available_icu: parseInt(form.available_icu) || 0,
        total_general: parseInt(form.total_general) || 0,
        available_general: parseInt(form.available_general) || 0,
        ...Object.fromEntries(BLOOD_KEYS.map((k) => [k, parseInt(form[k]) || 0])),
      };
      await addHospital(token, payload);
      setMessage({ type: 'success', text: 'Hospital added successfully' });
      setForm({ name: '', address: '', latitude: '', longitude: '', total_icu: '', available_icu: '', total_general: '', available_general: '', ...Object.fromEntries(BLOOD_KEYS.map((k) => [k, ''])) });
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to add hospital' });
    }
  };

  const handleEditHospital = async (e) => {
    e.preventDefault();
    if (!editId) return;
    setMessage(null);
    try {
      const payload = {
        name: form.name,
        address: form.address,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        total_icu: parseInt(form.total_icu) || 0,
        available_icu: parseInt(form.available_icu) || 0,
        total_general: parseInt(form.total_general) || 0,
        available_general: parseInt(form.available_general) || 0,
        disaster_mode: form.disaster_mode === true || form.disaster_mode === 'true',
        ...Object.fromEntries(BLOOD_KEYS.map((k) => [k, parseInt(form[k]) || 0])),
      };
      await updateHospital(token, editId, payload);
      setMessage({ type: 'success', text: 'Hospital updated successfully' });
      setEditId(null);
      setForm({ name: '', address: '', latitude: '', longitude: '', total_icu: '', available_icu: '', total_general: '', available_general: '', disaster_mode: false, ...Object.fromEntries(BLOOD_KEYS.map((k) => [k, ''])) });
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to update' });
    }
  };

  const startEdit = (h) => {
    setEditId(h.id);
    setForm({
      name: h.name,
      address: h.address,
      latitude: h.latitude,
      longitude: h.longitude,
      total_icu: h.total_icu,
      available_icu: h.available_icu,
      total_general: h.total_general,
      available_general: h.available_general,
      disaster_mode: h.disaster_mode,
      ...Object.fromEntries(BLOOD_KEYS.map((k) => [k, h[k] || ''])),
    });
  };

  return (
    <div className="admin-panel-page">
      <Navbar />
      <div className="admin-header">
        <h1>Admin Panel</h1>
        <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
      </div>

      <div className="admin-tabs">
        <button className={tab === 'analytics' ? 'tab active' : 'tab'} onClick={() => setTab('analytics')}>
          Analytics
        </button>
        <button className={tab === 'hospitals' ? 'tab active' : 'tab'} onClick={() => setTab('hospitals')}>
          Manage Hospitals
        </button>
      </div>

      <main className="admin-main">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <>
            {tab === 'analytics' && (
              <>
                <section className="admin-section">
                  <h2>Analytics</h2>
                  <AnalyticsChart analytics={analytics} />
                </section>
                <section className="admin-section">
                  <h2>Map Overview</h2>
                  <MapView hospitals={hospitals} />
                </section>
              </>
            )}

            {tab === 'hospitals' && (
              <section className="admin-section">
                <h2>{editId ? 'Edit Hospital' : 'Add New Hospital'}</h2>
                {message && (
                  <div className={`message message--${message.type}`}>{message.text}</div>
                )}
                <form className="admin-form" onSubmit={editId ? handleEditHospital : handleAddHospital}>
                  <div className="form-row">
                    <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                    <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
                  </div>
                  <div className="form-row">
                    <input type="number" step="any" placeholder="Latitude" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} required />
                    <input type="number" step="any" placeholder="Longitude" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} required />
                  </div>
                  <div className="form-row">
                    <input type="number" placeholder="Total ICU" value={form.total_icu} onChange={(e) => setForm({ ...form, total_icu: e.target.value })} />
                    <input type="number" placeholder="Available ICU" value={form.available_icu} onChange={(e) => setForm({ ...form, available_icu: e.target.value })} />
                  </div>
                  <div className="form-row">
                    <input type="number" placeholder="Total General" value={form.total_general} onChange={(e) => setForm({ ...form, total_general: e.target.value })} />
                    <input type="number" placeholder="Available General" value={form.available_general} onChange={(e) => setForm({ ...form, available_general: e.target.value })} />
                  </div>
                  <div className="form-row blood-row">
                    {BLOOD_KEYS.map((k) => (
                      <input key={k} type="number" placeholder={k.replace('blood_', '').toUpperCase()} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
                    ))}
                  </div>
                  {editId && (
                    <div className="form-row">
                      <label>
                        <input type="checkbox" checked={form.disaster_mode} onChange={(e) => setForm({ ...form, disaster_mode: e.target.checked })} />
                        Disaster Mode (override)
                      </label>
                    </div>
                  )}
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                      {editId ? 'Update' : 'Add Hospital'}
                    </button>
                    {editId && (
                      <button type="button" className="btn btn-secondary" onClick={() => { setEditId(null); setForm({ name: '', address: '', latitude: '', longitude: '', total_icu: '', available_icu: '', total_general: '', available_general: '', ...Object.fromEntries(BLOOD_KEYS.map((k) => [k, ''])) }); }}>
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <h3>Existing Hospitals</h3>
                <div className="admin-hospital-list">
                  {hospitals.map((h) => (
                    <div key={h.id} className="admin-hospital-item">
                      <div>
                        <strong>{h.name}</strong>
                        <span className="hospital-meta">ICU: {h.available_icu}/{h.total_icu}</span>
                      </div>
                      <button className="btn btn-small" onClick={() => startEdit(h)}>Edit</button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default AdminPanel;
