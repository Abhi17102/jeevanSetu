import React from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="navbar-logo">JeevanSetu</span>
          <span className="navbar-tagline">Bed & Blood Availability</span>
        </Link>
        <div className="navbar-links">
          <Link to="/" className="nav-link">Dashboard</Link>
          <Link to="/admin/login" className="nav-link">Admin</Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
