const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/chapters - get all chapters with user progress
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [chapters] = await db.execute(
      'SELECT id, phase_number, phase_label, title, icon, estimated_time, intro, order_index, xp_reward FROM chapters WHERE is_published = 1 ORDER BY order_index ASC'
    );
    const [progress] = await db.execute(
      'SELECT chapter_id, mcq_score, mcq_passed, exercises_done, all_exercises_done, chapter_completed, xp_earned FROM user_progress WHERE user_id = ?',
      [req.user.id]
    );
    const progressMap = {};
    progress.forEach(p => { progressMap[p.chapter_id] = p; });

    const result = chapters.map((ch, idx) => {
      const prog = progressMap[ch.id] || {};
      const prevChapter = idx > 0 ? chapters[idx - 1] : null;
      const prevProg = prevChapter ? progressMap[prevChapter.id] : null;
      const unlocked = idx === 0 || (prevProg && prevProg.chapter_completed);
      return {
        ...ch,
        unlocked,
        progress: {
          mcq_score: prog.mcq_score || 0,
          mcq_passed: !!prog.mcq_passed,
          exercises_done: prog.exercises_done ? JSON.parse(prog.exercises_done) : {},
          all_exercises_done: !!prog.all_exercises_done,
          chapter_completed: !!prog.chapter_completed,
          xp_earned: prog.xp_earned || 0
        }
      };
    });
    res.json({ chapters: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch chapters' });
  }
});

// GET /api/chapters/:id - get full chapter content
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM chapters WHERE id = ? AND is_published = 1',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Chapter not found' });
    const ch = rows[0];

    // Parse JSON fields
    ch.content = ch.content_json ? JSON.parse(ch.content_json) : [];
    ch.mcqs = ch.mcq_json ? JSON.parse(ch.mcq_json) : [];
    ch.exercises = ch.exercises_json ? JSON.parse(ch.exercises_json) : [];
    delete ch.content_json; delete ch.mcq_json; delete ch.exercises_json;

    // Get user progress for this chapter
    const [prog] = await db.execute(
      'SELECT * FROM user_progress WHERE user_id = ? AND chapter_id = ?',
      [req.user.id, ch.id]
    );
    ch.progress = prog[0] ? {
      mcq_score: prog[0].mcq_score,
      mcq_passed: !!prog[0].mcq_passed,
      exercises_done: prog[0].exercises_done ? JSON.parse(prog[0].exercises_done) : {},
      all_exercises_done: !!prog[0].all_exercises_done,
      chapter_completed: !!prog[0].chapter_completed
    } : { mcq_score: 0, mcq_passed: false, exercises_done: {}, all_exercises_done: false, chapter_completed: false };

    res.json({ chapter: ch });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch chapter' });
  }
});

module.exports = router;
