// leaderboard.js
const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT u.id, u.name, u.xp_points, u.streak_days, u.avatar_color,
             COUNT(p.id) as chapters_completed
      FROM users u
      LEFT JOIN user_progress p ON u.id = p.user_id AND p.chapter_completed = 1
      WHERE u.role = 'student'
      GROUP BY u.id ORDER BY u.xp_points DESC LIMIT 50
    `);
    const myRank = rows.findIndex(r => r.id === req.user.id) + 1;
    res.json({ leaderboard: rows, my_rank: myRank });
  } catch (err) { res.status(500).json({ error: 'Failed to fetch leaderboard' }); }
});

module.exports = router;
