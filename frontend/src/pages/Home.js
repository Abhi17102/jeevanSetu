import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import DisasterBanner from '../components/DisasterBanner';
import HospitalCard from '../components/HospitalCard';
import MapView from '../components/MapView';
import { fetchHospitals } from '../services/api';
import './Home.css';

const POLL_INTERVAL = 5000;

function Home() {
  const [hospitals, setHospitals] = useState([]);
  const [disasterMode, setDisasterMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userLocation, setUserLocation] = useState(null);

  const loadHospitals = useCallback(async () => {
    try {
      const lat = userLocation?.latitude;
      const lon = userLocation?.longitude;
      const res = await fetchHospitals(lat, lon);
      setHospitals(res.data.hospitals || []);
      setDisasterMode(res.data.disasterMode || false);
      setError(null);
    } catch (err) {
      setError('Failed to load hospitals. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [userLocation]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
        () => {},
        { enableHighAccuracy: true }
      );
    }
  }, []);

  useEffect(() => {
    loadHospitals();
    const interval = setInterval(loadHospitals, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [loadHospitals]);

  return (
    <div className="home">
      <Navbar />
      {disasterMode && <DisasterBanner />}

      <main className="home-main">
        <header className="home-header">
          <h1>Real-Time Bed & Blood Availability</h1>
          <p>Data refreshes every 5 seconds. Hospitals ranked by availability & distance.</p>
        </header>

        {loading && <div className="loading">Loading hospitals...</div>}
        {error && <div className="error-banner">{error}</div>}

        {!loading && (
          <>
            <section className="map-section">
              <MapView hospitals={hospitals} />
            </section>

            <section className="hospitals-section">
              <h2>Hospitals</h2>
              <div className="hospital-grid">
                {hospitals.map((h, i) => (
                  <HospitalCard key={h.id} hospital={h} rank={i + 1} />
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default Home;
