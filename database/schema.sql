-- CyberPath Database Schema
-- Run: mysql -u root -p < schema.sql

CREATE DATABASE IF NOT EXISTS cyberpath CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cyberpath;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student', 'admin') DEFAULT 'student',
  xp_points INT DEFAULT 0,
  streak_days INT DEFAULT 0,
  last_active DATE,
  avatar_color VARCHAR(20) DEFAULT '#1D9E75',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Chapters table (content stored as JSON for flexibility)
CREATE TABLE IF NOT EXISTS chapters (
  id INT AUTO_INCREMENT PRIMARY KEY,
  phase_number INT NOT NULL,
  phase_label VARCHAR(100) NOT NULL,
  title VARCHAR(200) NOT NULL,
  icon VARCHAR(10) DEFAULT '📚',
  estimated_time VARCHAR(20) DEFAULT '45 min',
  intro TEXT,
  content_json LONGTEXT,  -- stores sections array as JSON
  mcq_json LONGTEXT,      -- stores MCQ array as JSON
  exercises_json LONGTEXT, -- stores exercises array as JSON
  order_index INT NOT NULL,
  xp_reward INT DEFAULT 100,
  is_published TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- User progress per chapter
CREATE TABLE IF NOT EXISTS user_progress (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  chapter_id INT NOT NULL,
  mcq_score INT DEFAULT 0,          -- percentage 0-100
  mcq_passed TINYINT(1) DEFAULT 0,
  exercises_done JSON,               -- {"0": true, "1": false, "2": true}
  all_exercises_done TINYINT(1) DEFAULT 0,
  chapter_completed TINYINT(1) DEFAULT 0,
  xp_earned INT DEFAULT 0,
  completed_at TIMESTAMP NULL,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_chapter (user_id, chapter_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE
);

-- MCQ attempts history
CREATE TABLE IF NOT EXISTS mcq_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  chapter_id INT NOT NULL,
  answers_json JSON NOT NULL,  -- {"0": 2, "1": 0, "3": 1}
  score INT NOT NULL,          -- percentage
  correct_count INT NOT NULL,
  total_questions INT NOT NULL,
  attempt_number INT DEFAULT 1,
  attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE
);

-- Personal notes (per user, per chapter)
CREATE TABLE IF NOT EXISTS notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  chapter_id INT,              -- NULL means global/personal note
  title VARCHAR(255),
  content LONGTEXT NOT NULL,
  note_type ENUM('chapter', 'personal', 'command', 'summary') DEFAULT 'personal',
  tags VARCHAR(500),           -- comma-separated
  is_pinned TINYINT(1) DEFAULT 0,
  color VARCHAR(20) DEFAULT '#ffffff',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Practice workspace / command notes
CREATE TABLE IF NOT EXISTS practice_notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  content LONGTEXT,
  language VARCHAR(50) DEFAULT 'bash',   -- bash, python, text
  chapter_id INT,
  is_pinned TINYINT(1) DEFAULT 0,
  tags VARCHAR(300),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Lab/Exercise submissions (for combined final labs)
CREATE TABLE IF NOT EXISTS lab_submissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  lab_id VARCHAR(100) NOT NULL,       -- e.g. "final_lab_phase1"
  chapter_id INT,
  task_id VARCHAR(100) NOT NULL,
  status ENUM('pending', 'passed', 'failed') DEFAULT 'pending',
  user_output TEXT,
  notes TEXT,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Sessions (for persistent login)
CREATE TABLE IF NOT EXISTS sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  token VARCHAR(512) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- XP + activity log
CREATE TABLE IF NOT EXISTS xp_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  xp_gained INT NOT NULL,
  reason VARCHAR(200),       -- 'mcq_pass', 'chapter_complete', 'exercise_done'
  ref_id INT,                -- chapter_id or lab_id
  earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX idx_progress_user ON user_progress(user_id);
CREATE INDEX idx_progress_chapter ON user_progress(chapter_id);
CREATE INDEX idx_notes_user ON notes(user_id);
CREATE INDEX idx_mcq_user ON mcq_attempts(user_id);
CREATE INDEX idx_xp_user ON xp_log(user_id);
CREATE INDEX idx_sessions_token ON sessions(token);
CREATE INDEX idx_sessions_user ON sessions(user_id);

-- Default admin user (password: admin123 - change in production!)
-- bcrypt hash of 'admin123'
INSERT INTO users (name, email, password_hash, role, xp_points) VALUES
('Admin', 'admin@cyberpath.local', '$2b$10$rQZ5mJ5Kh9JhGK2ZK7qF8OqB5mJ5Kh9JhGK2ZK7qF8PLACEHOLDER', 'admin', 9999);

