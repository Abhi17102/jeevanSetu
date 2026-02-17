import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

function getMarkerColor(hospital) {
  const totalIcu = parseInt(hospital.total_icu) || 0;
  const availableIcu = parseInt(hospital.available_icu) || 0;
  const pct = totalIcu > 0 ? (availableIcu / totalIcu) * 100 : 0;
  if (pct >= 50) return '#16a34a';
  if (pct >= 20) return '#ca8a04';
  return '#dc2626';
}

function MapView({ hospitals }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (!mapRef.current || !hospitals?.length) return;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView(
        [parseFloat(hospitals[0].latitude), parseFloat(hospitals[0].longitude)],
        12
      );
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(mapInstanceRef.current);
    }

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    hospitals.forEach((h) => {
      const color = getMarkerColor(h);
      const icon = L.divIcon({
        className: 'custom-marker',
        html: `<div style="background:${color};width:20px;height:20px;border-radius:50%;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.3)"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      const marker = L.marker([parseFloat(h.latitude), parseFloat(h.longitude)], { icon })
        .addTo(mapInstanceRef.current)
        .bindPopup(`<b>${h.name}</b><br>ICU: ${h.available_icu}/${h.total_icu}`);
      markersRef.current.push(marker);
    });
  }, [hospitals]);

  return (
    <div className="map-container">
      <div ref={mapRef} className="map" />
      <div className="map-legend">
        <span><span className="legend-dot" style={{ background: '#16a34a' }} /> Available</span>
        <span><span className="legend-dot" style={{ background: '#ca8a04' }} /> Low</span>
        <span><span className="legend-dot" style={{ background: '#dc2626' }} /> Full</span>
      </div>
    </div>
  );
}

export default MapView;
