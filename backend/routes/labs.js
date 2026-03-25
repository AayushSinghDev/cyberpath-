// labs.js
const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/submit', authMiddleware, async (req, res) => {
  try {
    const { lab_id, task_id, chapter_id, status, user_output, notes } = req.body;
    await db.execute(
      `INSERT INTO lab_submissions (user_id, lab_id, chapter_id, task_id, status, user_output, notes)
       VALUES (?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE status=?, user_output=?, notes=?, submitted_at=NOW()`,
      [req.user.id, lab_id, chapter_id || null, task_id, status, user_output, notes,
       status, user_output, notes]
    );
    if (status === 'passed') {
      await db.execute('UPDATE users SET xp_points = xp_points + 20 WHERE id = ?', [req.user.id]);
      await db.execute('INSERT INTO xp_log (user_id, xp_gained, reason) VALUES (?,?,?)', [req.user.id, 20, 'lab_task_pass']);
    }
    res.json({ message: 'Lab submission saved', status });
  } catch (err) { res.status(500).json({ error: 'Failed to save lab submission' }); }
});

router.get('/progress/:lab_id', authMiddleware, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM lab_submissions WHERE user_id = ? AND lab_id = ?',
      [req.user.id, req.params.lab_id]
    );
    res.json({ submissions: rows });
  } catch (err) { res.status(500).json({ error: 'Failed to fetch lab progress' }); }
});

module.exports = router;
