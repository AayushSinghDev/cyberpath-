import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { chaptersAPI } from '../../api';
import styles from './Sidebar.module.css';

const NAV = [
  { to: '/dashboard', icon: '⊞', label: 'Dashboard' },
  { to: '/notes', icon: '📝', label: 'My Notes' },
  { to: '/leaderboard', icon: '🏆', label: 'Leaderboard' },
  { to: '/profile', icon: '👤', label: 'Profile' },
];

export default function Sidebar({ collapsed, onToggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [chapters, setChapters] = useState([]);
  const [phases, setPhases] = useState({});
  const [collapsedPhases, setCollapsedPhases] = useState({});

  useEffect(() => {
    chaptersAPI.getAll().then(res => {
      const chs = res.data.chapters;
      setChapters(chs);
      const grouped = {};
      chs.forEach(ch => {
        if (!grouped[ch.phase_label]) grouped[ch.phase_label] = [];
        grouped[ch.phase_label].push(ch);
      });
      setPhases(grouped);
    }).catch(() => {});
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  const initials = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const totalCompleted = chapters.filter(c => c.progress?.chapter_completed).length;
  const totalPct = chapters.length ? Math.round((totalCompleted / chapters.length) * 100) : 0;

  const getChapterStatus = (ch) => {
    if (ch.progress?.chapter_completed) return 'done';
    if (ch.unlocked) return 'active';
    return 'locked';
  };

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      {/* Header */}
      <div className={styles.header}>
        {!collapsed && (
          <div className={styles.brand}>
            <span className={styles.brandIcon}>🛡️</span>
            <span className={styles.brandName}>CyberPath</span>
          </div>
        )}
        <button className={styles.toggleBtn} onClick={onToggle} title={collapsed ? 'Expand' : 'Collapse'}>
          {collapsed ? '›' : '‹'}
        </button>
      </div>

      {/* User card */}
      {!collapsed && (
        <div className={styles.userCard}>
          <div className={styles.avatar} style={{ background: user?.avatar_color || '#1D9E75' }}>
            {initials}
          </div>
          <div className={styles.userInfo}>
            <p className={styles.userName}>{user?.name}</p>
            <p className={styles.userXP}>⚡ {user?.xp_points || 0} XP &nbsp;·&nbsp; 🔥 {user?.streak_days || 0} days</p>
          </div>
        </div>
      )}

      {/* Progress bar */}
      {!collapsed && (
        <div className={styles.progressWrap}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Overall progress</span>
            <span style={{ fontSize: 12, fontWeight: 500 }}>{totalPct}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${totalPct}%` }} />
          </div>
        </div>
      )}

      {/* Main nav */}
      <nav className={styles.nav}>
        {NAV.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
            title={collapsed ? label : ''}
          >
            <span className={styles.navIcon}>{icon}</span>
            {!collapsed && <span className={styles.navLabel}>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className={styles.divider} />

      {/* Chapters list */}
      {!collapsed && (
        <div className={styles.chaptersSection}>
          <p className={styles.sectionLabel}>Chapters</p>
          <div className={styles.chaptersList}>
            {Object.entries(phases).map(([phaseLabel, chs]) => (
              <div key={phaseLabel}>
                <button
                  className={styles.phaseHeader}
                  onClick={() => setCollapsedPhases(p => ({ ...p, [phaseLabel]: !p[phaseLabel] }))}
                >
                  <span>{phaseLabel}</span>
                  <span style={{ fontSize: 11 }}>{collapsedPhases[phaseLabel] ? '▶' : '▼'}</span>
                </button>
                {!collapsedPhases[phaseLabel] && chs.map(ch => {
                  const status = getChapterStatus(ch);
                  return (
                    <NavLink
                      key={ch.id}
                      to={status === 'locked' ? '#' : `/chapter/${ch.id}`}
                      className={({ isActive }) =>
                        `${styles.chapterItem} ${isActive && status !== 'locked' ? styles.chapterActive : ''} ${status === 'locked' ? styles.chapterLocked : ''}`
                      }
                      onClick={e => status === 'locked' && e.preventDefault()}
                      title={status === 'locked' ? 'Pehle wala chapter complete karo' : ch.title}
                    >
                      <span className={`${styles.chapterDot} ${styles[`dot_${status}`]}`}>
                        {status === 'done' ? '✓' : status === 'locked' ? '🔒' : ch.icon || '📚'}
                      </span>
                      <span className={styles.chapterTitle}>{ch.title}</span>
                      {status === 'done' && <span className={styles.doneCheck}>✓</span>}
                    </NavLink>
                  );
                })}
              </div>
            ))}
            {chapters.length === 0 && (
              <p style={{ fontSize: 13, color: 'var(--text-muted)', padding: '8px 0' }}>Loading chapters...</p>
            )}
          </div>
        </div>
      )}

      {/* Bottom logout */}
      <div className={styles.bottom}>
        <button className={styles.logoutBtn} onClick={handleLogout} title="Logout">
          <span>↩</span>
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
