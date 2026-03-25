const express = require('express');
const db = require('../db');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(authMiddleware, adminMiddleware);

// GET all chapters (admin)
router.get('/chapters', async (req, res) => {
  const [rows] = await db.execute('SELECT id, title, phase_number, order_index, is_published FROM chapters ORDER BY order_index');
  res.json({ chapters: rows });
});

// POST create chapter
router.post('/chapters', async (req, res) => {
  try {
    const { phase_number, phase_label, title, icon, estimated_time, intro, content, mcqs, exercises, order_index, xp_reward } = req.body;
    const [result] = await db.execute(
      'INSERT INTO chapters (phase_number, phase_label, title, icon, estimated_time, intro, content_json, mcq_json, exercises_json, order_index, xp_reward) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
      [phase_number, phase_label, title, icon || '📚', estimated_time || '45 min', intro,
       JSON.stringify(content || []), JSON.stringify(mcqs || []), JSON.stringify(exercises || []),
       order_index, xp_reward || 100]
    );
    res.status(201).json({ message: 'Chapter created', id: result.insertId });
  } catch (err) { res.status(500).json({ error: 'Failed to create chapter' }); }
});

// PUT update chapter
router.put('/chapters/:id', async (req, res) => {
  try {
    const { title, intro, content, mcqs, exercises, xp_reward, is_published } = req.body;
    await db.execute(
      'UPDATE chapters SET title=?, intro=?, content_json=?, mcq_json=?, exercises_json=?, xp_reward=?, is_published=? WHERE id=?',
      [title, intro, JSON.stringify(content), JSON.stringify(mcqs), JSON.stringify(exercises), xp_reward, is_published ? 1 : 0, req.params.id]
    );
    res.json({ message: 'Chapter updated' });
  } catch (err) { res.status(500).json({ error: 'Failed to update chapter' }); }
});

// GET all users (admin)
router.get('/users', async (req, res) => {
  const [rows] = await db.execute('SELECT id, name, email, role, xp_points, streak_days, created_at FROM users ORDER BY xp_points DESC');
  res.json({ users: rows });
});

// GET stats
router.get('/stats', async (req, res) => {
  const [users] = await db.execute('SELECT COUNT(*) as cnt FROM users WHERE role = "student"');
  const [completions] = await db.execute('SELECT COUNT(*) as cnt FROM user_progress WHERE chapter_completed = 1');
  const [mcqs] = await db.execute('SELECT COUNT(*) as cnt FROM mcq_attempts');
  res.json({ total_students: users[0].cnt, total_completions: completions[0].cnt, total_mcq_attempts: mcqs[0].cnt });
});

module.exports = router;
