-- SilentSignal Database Schema (3NF+)
-- Import this file directly in phpMyAdmin / XAMPP.
-- This is the canonical schema file for the project.

CREATE DATABASE IF NOT EXISTS hack
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE hack;

-- ============================================
-- CORE USER ENTITIES
-- ============================================

-- 1) Core user entity (BCNF compliant)
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  account_type ENUM('USER', 'ORG') NOT NULL DEFAULT 'USER',
  is_banned TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uniq_users_email (email),
  INDEX idx_users_created_at (created_at),
  INDEX idx_users_banned (is_banned),
  INDEX idx_users_account_type (account_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2) User profiles with onboarding data (1:1 with users)
-- Separated to avoid non-key dependencies in users table
CREATE TABLE IF NOT EXISTS user_profiles (
  user_id INT UNSIGNED NOT NULL,
  display_name VARCHAR(100) NULL,
  avatar_url VARCHAR(2048) NULL,
  bio TEXT NULL,
  -- Onboarding answers stored as JSON for flexibility
  -- Example: {"q1": "answer", "q2": "answer", "preferences": {...}}
  onboarding_data JSON NULL,
  updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  CONSTRAINT fk_profiles_user FOREIGN KEY (user_id)
    REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE RESTRICT,
  INDEX idx_profiles_display_name (display_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- ROLES & PERMISSIONS
-- ============================================

-- 3) Roles: separate relation (3NF/BCNF). Name is a candidate key.
CREATE TABLE IF NOT EXISTS roles (
  id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uniq_roles_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4) User ↔ Role (junction table). PK is (user_id, role_id).
CREATE TABLE IF NOT EXISTS user_roles (
  user_id INT UNSIGNED NOT NULL,
  role_id TINYINT UNSIGNED NOT NULL,
  assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  assigned_by INT UNSIGNED NULL,
  PRIMARY KEY (user_id, role_id),
  CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id)
    REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE RESTRICT,
  CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id)
    REFERENCES roles (id)
    ON DELETE RESTRICT
    ON UPDATE RESTRICT,
  CONSTRAINT fk_user_roles_assigner FOREIGN KEY (assigned_by)
    REFERENCES users (id)
    ON DELETE SET NULL
    ON UPDATE RESTRICT,
  INDEX idx_user_roles_user (user_id),
  INDEX idx_user_roles_role (role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- CONNECTIONS (FRIEND RELATIONSHIPS)
-- ============================================

-- 5) Connections: bidirectional friend/trust relationships
-- Status: 'pending', 'accepted', 'blocked'
CREATE TABLE IF NOT EXISTS connections (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  requester_id INT UNSIGNED NOT NULL,
  addressee_id INT UNSIGNED NOT NULL,
  status ENUM('pending', 'accepted', 'blocked') NOT NULL DEFAULT 'pending',
  nickname VARCHAR(100) NULL,
  trust_level TINYINT UNSIGNED NOT NULL DEFAULT 5, -- 1-10 scale
  is_emergency_contact TINYINT(1) NOT NULL DEFAULT 0,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uniq_connections_pair (requester_id, addressee_id),
  CONSTRAINT fk_connections_requester FOREIGN KEY (requester_id)
    REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE RESTRICT,
  CONSTRAINT fk_connections_addressee FOREIGN KEY (addressee_id)
    REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE RESTRICT,
  INDEX idx_connections_requester (requester_id),
  INDEX idx_connections_addressee (addressee_id),
  INDEX idx_connections_status (status),
  INDEX idx_connections_emergency (is_emergency_contact)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- CHECK-INS (SAFETY CHECK-INS)
-- ============================================

-- 6) Check-ins: safety check-ins via camera/music/pattern
-- Type: 'camera' (visual), 'music' (audio), 'pattern' (shape/gesture)
CREATE TABLE IF NOT EXISTS checkins (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  responder_id INT UNSIGNED NULL, -- Trusted contact responding (NULL = self-check-in)
  checkin_type ENUM('camera', 'music', 'pattern') NOT NULL,
  status ENUM('pending', 'safe', 'unsafe', 'no_response') NOT NULL DEFAULT 'pending',
  urgency_level TINYINT UNSIGNED NOT NULL DEFAULT 3, -- 1-5 scale
  -- Check-in data: JSON with type-specific fields
  -- camera: {"image_url": "...", "timestamp": "...", "location_hint": "..."}
  -- music: {"audio_url": "...", "pattern": "...", "duration": ms}
  -- pattern: {"pattern_type": "...", "gesture_data": "...", "sequence": [...]}
  checkin_data JSON NULL,
  location_hint VARCHAR(255) NULL, -- Optional, vague location
  response_note TEXT NULL, -- Optional response from responder
  responded_at TIMESTAMP NULL,
  expires_at TIMESTAMP NOT NULL, -- Auto-expire if no response
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_checkins_user FOREIGN KEY (user_id)
    REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE RESTRICT,
  CONSTRAINT fk_checkins_responder FOREIGN KEY (responder_id)
    REFERENCES users (id)
    ON DELETE SET NULL
    ON UPDATE RESTRICT,
  INDEX idx_checkins_user (user_id),
  INDEX idx_checkins_responder (responder_id),
  INDEX idx_checkins_status (status),
  INDEX idx_checkins_type (checkin_type),
  INDEX idx_checkins_expires (expires_at),
  INDEX idx_checkins_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SIGNALS (WORDLESS MESSAGES)
-- ============================================

-- 7) Signals: wordless communication messages
-- Type: 'look' (visual), 'sound' (audio), 'shape' (geometric pattern)
CREATE TABLE IF NOT EXISTS signals (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  sender_id INT UNSIGNED NOT NULL,
  recipient_id INT UNSIGNED NOT NULL,
  signal_type ENUM('look', 'sound', 'shape') NOT NULL,
  -- Signal data: JSON with type-specific fields
  -- look: {"colors": ["#FF0000", "#00FF00"], "pattern": "pulse", "duration": 2000}
  -- sound: {"frequency": 440, "pattern": "tone", "duration": 1000, "volume": 0.7}
  -- shape: {"shape": "circle", "size": 100, "pattern": "pulse", "color": "#0000FF"}
  signal_data JSON NOT NULL,
  message_context VARCHAR(255) NULL, -- Optional context hint (not displayed to user)
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  read_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_signals_sender FOREIGN KEY (sender_id)
    REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE RESTRICT,
  CONSTRAINT fk_signals_recipient FOREIGN KEY (recipient_id)
    REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE RESTRICT,
  INDEX idx_signals_sender (sender_id),
  INDEX idx_signals_recipient (recipient_id),
  INDEX idx_signals_type (signal_type),
  INDEX idx_signals_read (is_read),
  INDEX idx_signals_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- ALERTS (STATUS ALERTS)
-- ============================================

-- 8) Alerts: green/yellow/red status alerts
-- Severity: 'green' (safe/ok), 'yellow' (caution), 'red' (urgent/danger)
CREATE TABLE IF NOT EXISTS alerts (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  severity ENUM('green', 'yellow', 'red') NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NULL,
  -- Alert metadata: JSON with additional context
  -- {"source": "checkin", "related_checkin_id": 123, "auto_generated": true}
  metadata JSON NULL,
  is_acknowledged TINYINT(1) NOT NULL DEFAULT 0,
  acknowledged_at TIMESTAMP NULL,
  expires_at TIMESTAMP NULL, -- NULL = no expiration
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_alerts_user FOREIGN KEY (user_id)
    REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE RESTRICT,
  INDEX idx_alerts_user (user_id),
  INDEX idx_alerts_severity (severity),
  INDEX idx_alerts_acknowledged (is_acknowledged),
  INDEX idx_alerts_expires (expires_at),
  INDEX idx_alerts_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- RESOURCES (SUPPORT RESOURCES)
-- ============================================

-- 9) Resources: support resources (crisis hotlines, counseling, etc.)
-- Can be global (user_id = NULL) or user-specific
CREATE TABLE IF NOT EXISTS resources (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NULL, -- NULL = global resource, otherwise user-specific
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  resource_type ENUM('hotline', 'counseling', 'shelter', 'legal', 'medical', 'other') NOT NULL,
  -- Contact information: JSON with flexible fields
  -- {"phone": "1-800-XXX-XXXX", "email": "...", "website": "...", "hours": "..."}
  contact_info JSON NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  priority TINYINT UNSIGNED NOT NULL DEFAULT 5, -- 1-10 scale for sorting
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_resources_user FOREIGN KEY (user_id)
    REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE RESTRICT,
  INDEX idx_resources_user (user_id),
  INDEX idx_resources_type (resource_type),
  INDEX idx_resources_active (is_active),
  INDEX idx_resources_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SEED DATA
-- ============================================

-- Seed roles
INSERT IGNORE INTO roles (id, name, description) VALUES
  (1, 'user', 'Regular user'),
  (2, 'admin', 'Administrator'),
  (3, 'counselor', 'Support counselor');

-- Seed users (4 regular users + 2 counselors)
-- Password hash for "password123" (bcrypt, rounds=10)
-- NOTE: In production, generate unique hashes for each user
-- This hash is for demo purposes only: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
INSERT IGNORE INTO users (id, email, password_hash, is_banned) VALUES
  (1, 'alice@silentsignal.app', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 0),
  (2, 'bob@silentsignal.app', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 0),
  (3, 'charlie@silentsignal.app', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 0),
  (4, 'diana@silentsignal.app', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 0),
  (5, 'counselor1@silentsignal.app', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 0),
  (6, 'counselor2@silentsignal.app', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 0);

-- Seed user profiles
INSERT IGNORE INTO user_profiles (user_id, display_name, bio, onboarding_data) VALUES
  (1, 'Alice', 'Safety advocate and community helper', '{"preferred_signal": "look", "checkin_reminder": true}'),
  (2, 'Bob', 'Looking out for friends', '{"preferred_signal": "sound", "emergency_contacts": [1, 3]}'),
  (3, 'Charlie', 'Supporting the community', '{"preferred_signal": "shape", "privacy_level": 7}'),
  (4, 'Diana', 'New to SilentSignal', '{"preferred_signal": "look", "onboarding_complete": true}'),
  (5, 'Dr. Sarah Chen', 'Licensed counselor specializing in crisis support', '{"credentials": "LCSW", "specialties": ["crisis", "trauma"]}'),
  (6, 'Michael Torres', 'Mental health counselor and advocate', '{"credentials": "LMHC", "specialties": ["anxiety", "depression"]}');

-- Seed user roles
INSERT IGNORE INTO user_roles (user_id, role_id) VALUES
  (1, 1), -- Alice: user
  (2, 1), -- Bob: user
  (3, 1), -- Charlie: user
  (4, 1), -- Diana: user
  (5, 3), -- Counselor 1: counselor
  (6, 3); -- Counselor 2: counselor

-- Seed connections (friend relationships)
INSERT IGNORE INTO connections (requester_id, addressee_id, status, nickname, trust_level, is_emergency_contact) VALUES
  (1, 2, 'accepted', 'Bob', 8, 1), -- Alice ↔ Bob (accepted, emergency contact)
  (2, 1, 'accepted', 'Alice', 8, 1), -- Bob ↔ Alice (bidirectional)
  (1, 3, 'accepted', 'Charlie', 6, 0), -- Alice ↔ Charlie
  (3, 1, 'accepted', 'Alice', 6, 0),
  (2, 3, 'accepted', 'Charlie', 7, 0), -- Bob ↔ Charlie
  (3, 2, 'accepted', 'Bob', 7, 0),
  (4, 1, 'pending', 'Alice', 5, 0); -- Diana → Alice (pending)

-- Seed check-ins
INSERT IGNORE INTO checkins (user_id, responder_id, checkin_type, status, urgency_level, checkin_data, location_hint, expires_at) VALUES
  (1, 2, 'camera', 'safe', 2, '{"image_url": "/uploads/checkin_001.jpg", "timestamp": "2024-01-15T10:30:00Z"}', 'Home', DATE_ADD(NOW(), INTERVAL 1 HOUR)),
  (2, NULL, 'music', 'pending', 3, '{"audio_url": "/uploads/checkin_002.mp3", "pattern": "tone", "duration": 2000}', NULL, DATE_ADD(NOW(), INTERVAL 2 HOUR)),
  (3, 1, 'pattern', 'safe', 1, '{"pattern_type": "circle", "gesture_data": "completed", "sequence": [1, 2, 3]}', 'Office', DATE_ADD(NOW(), INTERVAL 30 MINUTE)),
  (1, NULL, 'camera', 'pending', 4, '{"image_url": "/uploads/checkin_003.jpg", "timestamp": "2024-01-15T14:00:00Z"}', 'Downtown', DATE_ADD(NOW(), INTERVAL 3 HOUR));

-- Seed signals (wordless messages)
INSERT IGNORE INTO signals (sender_id, recipient_id, signal_type, signal_data, message_context, is_read) VALUES
  (1, 2, 'look', '{"colors": ["#00FF00"], "pattern": "solid", "duration": 3000}', 'All good signal', 1),
  (2, 1, 'sound', '{"frequency": 440, "pattern": "tone", "duration": 1000, "volume": 0.6}', 'Quick check-in sound', 0),
  (3, 1, 'shape', '{"shape": "circle", "size": 80, "pattern": "pulse", "color": "#0000FF"}', 'Safe pattern', 1),
  (1, 3, 'look', '{"colors": ["#FFFF00", "#FF0000"], "pattern": "flash", "duration": 2000}', 'Caution signal', 0),
  (2, 3, 'sound', '{"frequency": 880, "pattern": "chord", "duration": 1500, "volume": 0.8}', 'Help needed sound', 1);

-- Seed alerts
INSERT IGNORE INTO alerts (user_id, severity, title, message, metadata, is_acknowledged, expires_at) VALUES
  (1, 'green', 'Check-in completed', 'Your check-in was marked as safe', '{"source": "checkin", "related_checkin_id": 1}', 1, NULL),
  (2, 'yellow', 'Pending check-in', 'You have a pending check-in that needs attention', '{"source": "system", "related_checkin_id": 2}', 0, DATE_ADD(NOW(), INTERVAL 2 HOUR)),
  (3, 'green', 'Signal received', 'You received a safe signal from Alice', '{"source": "signal", "related_signal_id": 3}', 1, NULL),
  (1, 'red', 'Urgent: No response', 'Your check-in request has not been responded to', '{"source": "checkin", "related_checkin_id": 4, "auto_generated": true}', 0, DATE_ADD(NOW(), INTERVAL 1 HOUR));

-- Seed resources (support resources)
INSERT IGNORE INTO resources (user_id, title, description, resource_type, contact_info, is_active, priority) VALUES
  (NULL, 'National Suicide Prevention Lifeline', '24/7 crisis support and suicide prevention', 'hotline', '{"phone": "988", "website": "https://988lifeline.org", "hours": "24/7"}', 1, 10),
  (NULL, 'Crisis Text Line', 'Free 24/7 crisis support via text', 'hotline', '{"phone": "741741", "website": "https://www.crisistextline.org", "hours": "24/7"}', 1, 9),
  (NULL, 'National Domestic Violence Hotline', 'Support for domestic violence situations', 'hotline', '{"phone": "1-800-799-7233", "website": "https://www.thehotline.org", "hours": "24/7"}', 1, 9),
  (5, 'Dr. Sarah Chen - Counseling Services', 'Individual and group counseling sessions', 'counseling', '{"phone": "555-0101", "email": "sarah.chen@silentsignal.app", "hours": "Mon-Fri 9am-5pm"}', 1, 8),
  (6, 'Michael Torres - Mental Health Support', 'Mental health counseling and support groups', 'counseling', '{"phone": "555-0102", "email": "michael.torres@silentsignal.app", "hours": "Mon-Fri 10am-6pm"}', 1, 8),
  (NULL, 'Local Emergency Services', '911 for immediate emergencies', 'medical', '{"phone": "911", "hours": "24/7"}', 1, 10),
  (NULL, 'RAINN (Sexual Assault Hotline)', 'National sexual assault hotline', 'hotline', '{"phone": "1-800-656-4673", "website": "https://www.rainn.org", "hours": "24/7"}', 1, 9);

-- ============================================
-- END OF SCHEMA
-- ============================================
