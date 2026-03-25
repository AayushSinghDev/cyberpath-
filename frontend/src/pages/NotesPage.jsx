import { useState, useEffect, useRef } from 'react';
import { notesAPI } from '../api';
import toast from 'react-hot-toast';
import styles from './NotesPage.module.css';

const NOTE_COLORS = ['#ffffff', '#FAEEDA', '#E1F5EE', '#E6F1FB', '#EEEDFE', '#FCEBEB'];
const LANGUAGES = ['bash', 'python', 'text', 'sql', 'javascript'];

export default function NotesPage() {
  const [tab, setTab] = useState('notes');
  const [notes, setNotes] = useState([]);
  const [practice, setPractice] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);   // null | 'new' | {id, ...}
  const [editingPrac, setEditingPrac] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const textRef = useRef(null);

  useEffect(() => {
    Promise.all([notesAPI.getAll(), notesAPI.getPractice()])
      .then(([nRes, pRes]) => { setNotes(nRes.data.notes); setPractice(pRes.data.notes); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // ── Notes CRUD ──────────────────────────────────────────────────────────────
  const saveNote = async (form) => {
    try {
      if (form.id) {
        const res = await notesAPI.update(form.id, form);
        setNotes(ns => ns.map(n => n.id === form.id ? res.data.note : n));
        toast.success('Note updated!');
      } else {
        const res = await notesAPI.create(form);
        setNotes(ns => [res.data.note, ...ns]);
        toast.success('Note saved!');
      }
      setEditing(null);
    } catch { toast.error('Save failed'); }
  };

  const deleteNote = async (id) => {
    if (!confirm('Note delete karo?')) return;
    await notesAPI.delete(id);
    setNotes(ns => ns.filter(n => n.id !== id));
    toast.success('Deleted');
  };

  const togglePin = async (note) => {
    const res = await notesAPI.update(note.id, { ...note, is_pinned: !note.is_pinned });
    setNotes(ns => ns.map(n => n.id === note.id ? res.data.note : n));
  };

  // ── Practice CRUD ────────────────────────────────────────────────────────────
  const savePractice = async (form) => {
    try {
      if (form.id) {
        const res = await notesAPI.updatePractice(form.id, form);
        setPractice(ps => ps.map(p => p.id === form.id ? res.data.note : p));
        toast.success('Saved!');
      } else {
        const res = await notesAPI.createPractice(form);
        setPractice(ps => [res.data.note, ...ps]);
        toast.success('Created!');
      }
      setEditingPrac(null);
    } catch { toast.error('Save failed'); }
  };

  const deletePractice = async (id) => {
    if (!confirm('Delete karo?')) return;
    await notesAPI.deletePractice(id);
    setPractice(ps => ps.filter(p => p.id !== id));
    toast.success('Deleted');
  };

  // ── Filter notes ─────────────────────────────────────────────────────────────
  const filteredNotes = notes.filter(n => {
    const matchSearch = !search || n.title?.toLowerCase().includes(search.toLowerCase()) || n.content?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'pinned' && n.is_pinned) || n.note_type === filter;
    return matchSearch && matchFilter;
  });

  if (loading) return <div className={styles.loading}><div className={styles.spinner}/><p>Loading notes...</p></div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1>My Workspace</h1>
          <p>Notes, commands aur practice — sab ek jagah</p>
        </div>
        <button className="btn btn-primary" onClick={() => tab === 'notes' ? setEditing({ title: '', content: '', color: '#ffffff', note_type: 'personal', tags: '' }) : setEditingPrac({ title: '', content: '', language: 'bash', tags: '' })}>
          + New {tab === 'notes' ? 'Note' : 'Practice'}
        </button>
      </div>

      <div className={styles.tabs}>
        <button className={`${styles.tab} ${tab === 'notes' ? styles.tabActive : ''}`} onClick={() => setTab('notes')}>
          📝 Notes ({notes.length})
        </button>
        <button className={`${styles.tab} ${tab === 'practice' ? styles.tabActive : ''}`} onClick={() => setTab('practice')}>
          💻 Practice Workspace ({practice.length})
        </button>
      </div>

      {tab === 'notes' && (
        <>
          <div className={styles.toolbar}>
            <input
              type="text"
              placeholder="Search notes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ maxWidth: 280 }}
            />
            <div className={styles.filters}>
              {['all', 'pinned', 'personal', 'chapter', 'command', 'summary'].map(f => (
                <button key={f} className={`${styles.filterBtn} ${filter === f ? styles.filterActive : ''}`} onClick={() => setFilter(f)}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {editing && (
            <NoteEditor
              initial={editing}
              onSave={saveNote}
              onCancel={() => setEditing(null)}
            />
          )}

          {filteredNotes.length === 0 ? (
            <div className={styles.empty}>
              <p style={{ fontSize: 36, marginBottom: 12 }}>📝</p>
              <p>Koi note nahi mila. Naya note banao!</p>
            </div>
          ) : (
            <div className={styles.notesGrid}>
              {filteredNotes.map(note => (
                <div
                  key={note.id}
                  className={styles.noteCard}
                  style={{ background: note.color || '#fff', borderColor: note.is_pinned ? 'var(--green)' : 'var(--border)' }}
                >
                  <div className={styles.noteCardHeader}>
                    <h3 className={styles.noteTitle}>{note.title || 'Untitled'}</h3>
                    <div className={styles.noteActions}>
                      <button onClick={() => togglePin(note)} title="Pin" className={styles.iconBtn}>{note.is_pinned ? '📌' : '📎'}</button>
                      <button onClick={() => setEditing(note)} title="Edit" className={styles.iconBtn}>✏️</button>
                      <button onClick={() => deleteNote(note.id)} title="Delete" className={styles.iconBtn}>🗑️</button>
                    </div>
                  </div>
                  {note.note_type && note.note_type !== 'personal' && (
                    <span className={`badge badge-blue`} style={{ fontSize: 11, marginBottom: 8 }}>{note.note_type}</span>
                  )}
                  <p className={styles.noteContent}>{note.content}</p>
                  {note.tags && <p className={styles.noteTags}>{note.tags.split(',').map(t => t.trim()).filter(Boolean).map(t => <span key={t} className={styles.tag}>{t}</span>)}</p>}
                  <p className={styles.noteDate}>{new Date(note.updated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'practice' && (
        <PracticeWorkspace
          items={practice}
          editing={editingPrac}
          setEditing={setEditingPrac}
          onSave={savePractice}
          onDelete={deletePractice}
        />
      )}
    </div>
  );
}

// ── Note Editor Modal ─────────────────────────────────────────────────────────
function NoteEditor({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial);
  const NOTE_COLORS = ['#ffffff', '#FAEEDA', '#E1F5EE', '#E6F1FB', '#EEEDFE', '#fff0f0'];
  const up = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div className={styles.editorWrap}>
      <div className={styles.editor}>
        <h3 className={styles.editorTitle}>{form.id ? 'Note Edit Karo' : 'Naya Note'}</h3>
        <div className="form-group">
          <label>Title</label>
          <input type="text" placeholder="Note ka naam..." value={form.title} onChange={e => up('title', e.target.value)} autoFocus />
        </div>
        <div className="form-group">
          <label>Type</label>
          <select value={form.note_type} onChange={e => up('note_type', e.target.value)}>
            {['personal','chapter','command','summary'].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Content</label>
          <textarea rows={8} placeholder="Apna note yahan likhao..." value={form.content} onChange={e => up('content', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Tags (comma separated)</label>
          <input type="text" placeholder="networking, linux, hacking" value={form.tags} onChange={e => up('tags', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Color</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {NOTE_COLORS.map(c => (
              <button key={c} onClick={() => up('color', c)} style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: form.color === c ? '2px solid var(--green)' : '1px solid var(--border)', cursor: 'pointer' }} />
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
          <button className="btn" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(form)} disabled={!form.content}>Save Note</button>
        </div>
      </div>
    </div>
  );
}

// ── Practice Workspace ────────────────────────────────────────────────────────
function PracticeWorkspace({ items, editing, setEditing, onSave, onDelete }) {
  const [active, setActive] = useState(null);

  const activeItem = active !== null ? items.find(i => i.id === active) : null;

  return (
    <div className={styles.practiceLayout}>
      {/* Left: list */}
      <div className={styles.practiceList}>
        {editing && !editing.id && (
          <PracticeEditor initial={editing} onSave={onSave} onCancel={() => setEditing(null)} />
        )}
        {items.length === 0 && !editing && (
          <div className={styles.empty}><p style={{ fontSize: 28 }}>💻</p><p style={{ fontSize: 13 }}>Koi practice note nahi. Banao!</p></div>
        )}
        {items.map(item => (
          <div key={item.id} className={`${styles.practiceItem} ${active === item.id ? styles.practiceItemActive : ''}`} onClick={() => setActive(active === item.id ? null : item.id)}>
            <div className={styles.practiceItemHeader}>
              <span className={`badge badge-gray`} style={{ fontSize: 10 }}>{item.language || 'bash'}</span>
              <div className={styles.noteActions}>
                <button onClick={e => { e.stopPropagation(); setEditing(item); }} className={styles.iconBtn}>✏️</button>
                <button onClick={e => { e.stopPropagation(); onDelete(item.id); }} className={styles.iconBtn}>🗑️</button>
              </div>
            </div>
            <p className={styles.practiceTitle}>{item.title}</p>
            {active === item.id && editing?.id === item.id ? (
              <PracticeEditor initial={editing} onSave={onSave} onCancel={() => setEditing(null)} />
            ) : active === item.id && (
              <pre className={styles.practiceCode}><code>{item.content}</code></pre>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function PracticeEditor({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial);
  const up = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div className={styles.practiceEditorInline} onClick={e => e.stopPropagation()}>
      <input type="text" placeholder="Title..." value={form.title} onChange={e => up('title', e.target.value)} style={{ marginBottom: 8 }} autoFocus />
      <select value={form.language} onChange={e => up('language', e.target.value)} style={{ marginBottom: 8, padding: '6px 10px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13 }}>
        {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
      </select>
      <textarea rows={6} placeholder="Commands / code yahan likhao..." value={form.content} onChange={e => up('content', e.target.value)} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, marginBottom: 8 }} />
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button className="btn btn-sm" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary btn-sm" onClick={() => onSave(form)} disabled={!form.content}>Save</button>
      </div>
    </div>
  );
}
