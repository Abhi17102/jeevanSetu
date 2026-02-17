-- JeevanSetu - PostgreSQL Schema
-- Run this on Supabase PostgreSQL or any PostgreSQL instance

-- Admin table for JWT authentication
CREATE TABLE IF NOT EXISTS admin (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Hospitals table
CREATE TABLE IF NOT EXISTS hospitals (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    total_icu INTEGER NOT NULL DEFAULT 0,
    available_icu INTEGER NOT NULL DEFAULT 0,
    total_general INTEGER NOT NULL DEFAULT 0,
    available_general INTEGER NOT NULL DEFAULT 0,
    blood_a_pos INTEGER NOT NULL DEFAULT 0,
    blood_a_neg INTEGER NOT NULL DEFAULT 0,
    blood_b_pos INTEGER NOT NULL DEFAULT 0,
    blood_b_neg INTEGER NOT NULL DEFAULT 0,
    blood_o_pos INTEGER NOT NULL DEFAULT 0,
    blood_o_neg INTEGER NOT NULL DEFAULT 0,
    blood_ab_pos INTEGER NOT NULL DEFAULT 0,
    blood_ab_neg INTEGER NOT NULL DEFAULT 0,
    disaster_mode BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reservations table
CREATE TABLE IF NOT EXISTS reservations (
    id SERIAL PRIMARY KEY,
    hospital_id INTEGER NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
    bed_type VARCHAR(20) NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_reservations_hospital ON reservations(hospital_id);
CREATE INDEX IF NOT EXISTS idx_reservations_expires ON reservations(expires_at);
CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations(status);
CREATE INDEX IF NOT EXISTS idx_hospitals_disaster ON hospitals(disaster_mode);

-- Run backend/scripts/seed-admin.js to create admin (username: admin, password: admin123)

-- Sample hospitals data (single city - Delhi coordinates)
INSERT INTO hospitals (name, address, latitude, longitude, total_icu, available_icu, total_general, available_general, blood_a_pos, blood_a_neg, blood_b_pos, blood_b_neg, blood_o_pos, blood_o_neg, blood_ab_pos, blood_ab_neg) VALUES
('City General Hospital', '123 Medical Avenue', 28.6139, 77.2090, 50, 35, 200, 120, 45, 20, 38, 15, 55, 25, 18, 10),
('Metro Care Center', '456 Health Street', 28.6500, 77.2300, 30, 8, 150, 80, 25, 12, 30, 10, 40, 18, 12, 8),
('Emergency Trauma Unit', '789 Rescue Road', 28.6200, 77.2200, 40, 25, 180, 95, 35, 18, 32, 14, 48, 22, 15, 9);
