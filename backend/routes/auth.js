const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'cyberpath_secret_change_in_prod';
const SALT_ROUNDS = 10;

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'Name, email aur password required hain' });
    if (password.length < 8)
      return res.status(400).json({ error: 'Password kam se kam 8 characters ka hona chahiye' });

    const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length)
      return res.status(409).json({ error: 'Yeh email already registered hai' });

    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const [result] = await db.execute(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email.toLowerCase(), hash]
    );

    const token = jwt.sign({ userId: result.insertId }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({
      message: 'Registration successful!',
      token,
      user: { id: result.insertId, name, email, role: 'student', xp_points: 0, streak_days: 0 }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email aur password required hain' });

    const [rows] = await db.execute(
      'SELECT id, name, email, password_hash, role, xp_points, streak_days, last_active FROM users WHERE email = ?',
      [email.toLowerCase()]
    );
    if (!rows.length)
      return res.status(401).json({ error: 'Email ya password galat hai' });

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid)
      return res.status(401).json({ error: 'Email ya password galat hai' });

    // Update streak
    const today = new Date().toISOString().split('T')[0];
    const lastActive = user.last_active ? user.last_active.toISOString().split('T')[0] : null;
    let newStreak = user.streak_days;
    if (lastActive) {
      const diff = Math.floor((new Date(today) - new Date(lastActive)) / 86400000);
      if (diff === 1) newStreak += 1;
      else if (diff > 1) newStreak = 1;
    } else { newStreak = 1; }
    await db.execute('UPDATE users SET last_active = ?, streak_days = ? WHERE id = ?', [today, newStreak, user.id]);

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: {
        id: user.id, name: user.name, email: user.email,
        role: user.role, xp_points: user.xp_points, streak_days: newStreak
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// GET /api/auth/me - get current user
router.get('/me', authMiddleware, async (req, res) => {
  res.json({ user: req.user });
});

// POST /api/auth/logout
router.post('/logout', authMiddleware, (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;
