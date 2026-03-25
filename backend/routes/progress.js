const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/progress/mcq - submit MCQ answers
router.post('/mcq', authMiddleware, async (req, res) => {
  const conn = await db.getConnection();
  try {
    const { chapter_id, answers, score, correct_count, total_questions } = req.body;
    const userId = req.user.id;
    const passed = score >= 60;

    // Count attempt number
    const [attempts] = await conn.execute(
      'SELECT COUNT(*) as cnt FROM mcq_attempts WHERE user_id = ? AND chapter_id = ?',
      [userId, chapter_id]
    );
    const attemptNum = (attempts[0].cnt || 0) + 1;

    // Save attempt
    await conn.execute(
      'INSERT INTO mcq_attempts (user_id, chapter_id, answers_json, score, correct_count, total_questions, attempt_number) VALUES (?,?,?,?,?,?,?)',
      [userId, chapter_id, JSON.stringify(answers), score, correct_count, total_questions, attemptNum]
    );

    // Update or create progress
    await conn.execute(`
      INSERT INTO user_progress (user_id, chapter_id, mcq_score, mcq_passed)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE mcq_score = GREATEST(mcq_score, ?), mcq_passed = IF(? = 1, 1, mcq_passed)
    `, [userId, chapter_id, score, passed ? 1 : 0, score, passed ? 1 : 0]);

    // Award XP if first pass
    let xpGained = 0;
    if (passed && attemptNum === 1) {
      xpGained = 50;
      await conn.execute('UPDATE users SET xp_points = xp_points + ? WHERE id = ?', [xpGained, userId]);
      await conn.execute('INSERT INTO xp_log (user_id, xp_gained, reason, ref_id) VALUES (?,?,?,?)', [userId, xpGained, 'mcq_first_pass', chapter_id]);
    }

    await checkAndCompleteChapter(conn, userId, chapter_id);
    conn.release();
    res.json({ passed, score, xp_gained: xpGained, attempt_number: attemptNum });
  } catch (err) {
    conn.release();
    console.error(err);
    res.status(500).json({ error: 'Failed to save MCQ result' });
  }
});

// POST /api/progress/exercise - mark exercise done
router.post('/exercise', authMiddleware, async (req, res) => {
  const conn = await db.getConnection();
  try {
    const { chapter_id, exercise_index } = req.body;
    const userId = req.user.id;

    // Get current exercises_done
    const [rows] = await conn.execute(
      'SELECT exercises_done FROM user_progress WHERE user_id = ? AND chapter_id = ?',
      [userId, chapter_id]
    );
    let exercisesDone = rows[0]?.exercises_done ? JSON.parse(rows[0].exercises_done) : {};
    exercisesDone[exercise_index] = true;

    // Get total exercises for this chapter
    const [chRows] = await conn.execute('SELECT exercises_json FROM chapters WHERE id = ?', [chapter_id]);
    const totalExercises = chRows[0]?.exercises_json ? JSON.parse(chRows[0].exercises_json).length : 0;
    const allDone = Object.keys(exercisesDone).length >= totalExercises &&
      Object.values(exercisesDone).every(Boolean);

    await conn.execute(`
      INSERT INTO user_progress (user_id, chapter_id, exercises_done, all_exercises_done)
      VALUES (?,?,?,?)
      ON DUPLICATE KEY UPDATE exercises_done = ?, all_exercises_done = ?
    `, [userId, chapter_id, JSON.stringify(exercisesDone), allDone ? 1 : 0, JSON.stringify(exercisesDone), allDone ? 1 : 0]);

    let xpGained = 0;
    if (allDone) {
      xpGained = 30;
      await conn.execute('UPDATE users SET xp_points = xp_points + ? WHERE id = ?', [xpGained, userId]);
      await conn.execute('INSERT INTO xp_log (user_id, xp_gained, reason, ref_id) VALUES (?,?,?,?)', [userId, xpGained, 'exercises_complete', chapter_id]);
    }

    await checkAndCompleteChapter(conn, userId, chapter_id);
    conn.release();
    res.json({ exercises_done: exercisesDone, all_done: allDone, xp_gained: xpGained });
  } catch (err) {
    conn.release();
    console.error(err);
    res.status(500).json({ error: 'Failed to update exercise' });
  }
});

async function checkAndCompleteChapter(conn, userId, chapterId) {
  const [prog] = await conn.execute(
    'SELECT mcq_passed, all_exercises_done, chapter_completed FROM user_progress WHERE user_id = ? AND chapter_id = ?',
    [userId, chapterId]
  );
  if (!prog.length) return;
  const p = prog[0];
  if (p.mcq_passed && p.all_exercises_done && !p.chapter_completed) {
    const [chRows] = await conn.execute('SELECT xp_reward FROM chapters WHERE id = ?', [chapterId]);
    const xpReward = chRows[0]?.xp_reward || 100;
    await conn.execute(
      'UPDATE user_progress SET chapter_completed = 1, completed_at = NOW(), xp_earned = ? WHERE user_id = ? AND chapter_id = ?',
      [xpReward, userId, chapterId]
    );
    await conn.execute('UPDATE users SET xp_points = xp_points + ? WHERE id = ?', [xpReward, userId]);
    await conn.execute('INSERT INTO xp_log (user_id, xp_gained, reason, ref_id) VALUES (?,?,?,?)', [userId, xpReward, 'chapter_complete', chapterId]);
  }
}

// GET /api/progress/summary - user stats
router.get('/summary', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const [completed] = await db.execute('SELECT COUNT(*) as cnt FROM user_progress WHERE user_id = ? AND chapter_completed = 1', [userId]);
    const [totalCh] = await db.execute('SELECT COUNT(*) as cnt FROM chapters WHERE is_published = 1');
    const [user] = await db.execute('SELECT xp_points, streak_days FROM users WHERE id = ?', [userId]);
    res.json({
      chapters_completed: completed[0].cnt,
      total_chapters: totalCh[0].cnt,
      xp_points: user[0]?.xp_points || 0,
      streak_days: user[0]?.streak_days || 0
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

module.exports = router;
