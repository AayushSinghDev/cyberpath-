const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/notes - all notes for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { chapter_id, type } = req.query;
    let query = 'SELECT * FROM notes WHERE user_id = ?';
    const params = [req.user.id];
    if (chapter_id) { query += ' AND chapter_id = ?'; params.push(chapter_id); }
    if (type) { query += ' AND note_type = ?'; params.push(type); }
    query += ' ORDER BY is_pinned DESC, updated_at DESC';
    const [notes] = await db.execute(query, params);
    res.json({ notes });
  } catch (err) { res.status(500).json({ error: 'Failed to fetch notes' }); }
});

// POST /api/notes - create note
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { chapter_id, title, content, note_type, tags, color } = req.body;
    if (!content) return res.status(400).json({ error: 'Content required' });
    const [result] = await db.execute(
      'INSERT INTO notes (user_id, chapter_id, title, content, note_type, tags, color) VALUES (?,?,?,?,?,?,?)',
      [req.user.id, chapter_id || null, title || '', content, note_type || 'personal', tags || '', color || '#ffffff']
    );
    const [rows] = await db.execute('SELECT * FROM notes WHERE id = ?', [result.insertId]);
    res.status(201).json({ note: rows[0] });
  } catch (err) { res.status(500).json({ error: 'Failed to create note' }); }
});

// PUT /api/notes/:id - update note
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, content, tags, is_pinned, color } = req.body;
    await db.execute(
      'UPDATE notes SET title=?, content=?, tags=?, is_pinned=?, color=? WHERE id=? AND user_id=?',
      [title, content, tags, is_pinned ? 1 : 0, color, req.params.id, req.user.id]
    );
    const [rows] = await db.execute('SELECT * FROM notes WHERE id = ?', [req.params.id]);
    res.json({ note: rows[0] });
  } catch (err) { res.status(500).json({ error: 'Failed to update note' }); }
});

// DELETE /api/notes/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await db.execute('DELETE FROM notes WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ message: 'Note deleted' });
  } catch (err) { res.status(500).json({ error: 'Failed to delete note' }); }
});

// Practice notes
router.get('/practice', authMiddleware, async (req, res) => {
  try {
    const [notes] = await db.execute(
      'SELECT * FROM practice_notes WHERE user_id = ? ORDER BY is_pinned DESC, updated_at DESC',
      [req.user.id]
    );
    res.json({ notes });
  } catch (err) { res.status(500).json({ error: 'Failed to fetch practice notes' }); }
});

router.post('/practice', authMiddleware, async (req, res) => {
  try {
    const { title, content, language, chapter_id, tags } = req.body;
    const [result] = await db.execute(
      'INSERT INTO practice_notes (user_id, title, content, language, chapter_id, tags) VALUES (?,?,?,?,?,?)',
      [req.user.id, title || 'Untitled', content || '', language || 'bash', chapter_id || null, tags || '']
    );
    const [rows] = await db.execute('SELECT * FROM practice_notes WHERE id = ?', [result.insertId]);
    res.status(201).json({ note: rows[0] });
  } catch (err) { res.status(500).json({ error: 'Failed to create practice note' }); }
});

router.put('/practice/:id', authMiddleware, async (req, res) => {
  try {
    const { title, content, language, tags, is_pinned } = req.body;
    await db.execute(
      'UPDATE practice_notes SET title=?, content=?, language=?, tags=?, is_pinned=? WHERE id=? AND user_id=?',
      [title, content, language, tags, is_pinned ? 1 : 0, req.params.id, req.user.id]
    );
    const [rows] = await db.execute('SELECT * FROM practice_notes WHERE id = ?', [req.params.id]);
    res.json({ note: rows[0] });
  } catch (err) { res.status(500).json({ error: 'Failed to update' }); }
});

router.delete('/practice/:id', authMiddleware, async (req, res) => {
  try {
    await db.execute('DELETE FROM practice_notes WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ error: 'Failed to delete' }); }
});

module.exports = router;
