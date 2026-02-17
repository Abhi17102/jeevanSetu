import React from 'react';
import './DisasterBanner.css';

function DisasterBanner() {
  return (
    <div className="disaster-banner">
      <span className="disaster-icon">🚨</span>
      <span>DISASTER MODE ACTIVE – ICU availability below 20%. Critical hospitals highlighted.</span>
    </div>
  );
}

export default DisasterBanner;
