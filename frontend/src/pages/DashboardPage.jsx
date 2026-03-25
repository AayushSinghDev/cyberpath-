import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { chaptersAPI, progressAPI } from '../api';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [chapters, setChapters] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([chaptersAPI.getAll(), progressAPI.getSummary()])
      .then(([chRes, sumRes]) => {
        setChapters(chRes.data.chapters);
        setSummary(sumRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const currentChapter = chapters.find(c => c.unlocked && !c.progress?.chapter_completed)
    || chapters.find(c => c.unlocked);
  const completed = chapters.filter(c => c.progress?.chapter_completed).length;
  const pct = chapters.length ? Math.round((completed / chapters.length) * 100) : 0;

  const phases = {};
  chapters.forEach(ch => {
    if (!phases[ch.phase_label]) phases[ch.phase_label] = [];
    phases[ch.phase_label].push(ch);
  });

  if (loading) return (
    <div className={styles.loadingWrap}>
      <div className={styles.spinner} />
      <p>Loading your dashboard...</p>
    </div>
  );

  return (
    <div className={styles.page}>
      {/* Welcome header */}
      <div className={styles.welcome}>
        <div>
          <h1>Namaste, {user?.name?.split(' ')[0]}! 👋</h1>
          <p>Aaj bhi kuch naya seekhte hain. Consistency hi key hai!</p>
        </div>
        {currentChapter && (
          <button className="btn btn-primary" onClick={() => navigate(`/chapter/${currentChapter.id}`)}>
            Continue Seekhna →
          </button>
        )}
      </div>

      {/* Stats row */}
      <div className={styles.statsRow}>
        {[
          { label: 'XP Points', value: user?.xp_points || 0, icon: '⚡', color: 'amber' },
          { label: 'Day Streak', value: `${user?.streak_days || 0} days`, icon: '🔥', color: 'red' },
          { label: 'Chapters Done', value: `${completed} / ${chapters.length}`, icon: '📚', color: 'green' },
          { label: 'MCQ Attempts', value: summary?.total_mcq_attempts || 0, icon: '✅', color: 'blue' },
        ].map(s => (
          <div key={s.label} className={`${styles.statCard} ${styles[`stat_${s.color}`]}`}>
            <span className={styles.statIcon}>{s.icon}</span>
            <div>
              <p className={styles.statValue}>{s.value}</p>
              <p className={styles.statLabel}>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Overall progress */}
      <div className={styles.progressCard}>
        <div className={styles.progressHeader}>
          <h3>Overall Progress</h3>
          <span className={styles.progressPct}>{pct}% Complete</span>
        </div>
        <div className="progress-bar" style={{ height: 10 }}>
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <p className={styles.progressSub}>{completed} chapters complete · {chapters.length - completed} remaining</p>
      </div>

      {/* Chapters by phase */}
      {Object.entries(phases).map(([phaseLabel, chs]) => (
        <div key={phaseLabel} className={styles.phaseSection}>
          <h2 className={styles.phaseTitle}>{phaseLabel}</h2>
          <div className={styles.chaptersGrid}>
            {chs.map(ch => {
              const status = ch.progress?.chapter_completed ? 'done'
                : ch.unlocked ? 'active' : 'locked';
              return (
                <div
                  key={ch.id}
                  className={`${styles.chapterCard} ${styles[`card_${status}`]}`}
                  onClick={() => status !== 'locked' && navigate(`/chapter/${ch.id}`)}
                >
                  <div className={styles.cardTop}>
                    <span className={styles.cardIcon}>{ch.icon || '📚'}</span>
                    <span className={`badge ${status === 'done' ? 'badge-green' : status === 'active' ? 'badge-blue' : 'badge-gray'}`}>
                      {status === 'done' ? 'Complete' : status === 'active' ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                  <h3 className={styles.cardTitle}>{ch.title}</h3>
                  <p className={styles.cardTime}>⏱ {ch.estimated_time}</p>
                  {ch.unlocked && (
                    <div className={styles.cardProgress}>
                      <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                        <span className={`${styles.pill} ${ch.progress?.mcq_passed ? styles.pillDone : ''}`}>MCQ</span>
                        <span className={`${styles.pill} ${ch.progress?.all_exercises_done ? styles.pillDone : ''}`}>Exercises</span>
                        {ch.progress?.chapter_completed && <span className={`${styles.pill} ${styles.pillDone}`}>✓ Done</span>}
                      </div>
                      {ch.progress?.mcq_score > 0 && (
                        <p className={styles.scoreText}>Best score: {ch.progress.mcq_score}%</p>
                      )}
                    </div>
                  )}
                  {status === 'locked' && (
                    <p className={styles.lockedNote}>🔒 Pehle wala chapter complete karo</p>
                  )}
                  <div className={styles.xpBadge}>+{ch.xp_reward} XP</div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Quick links */}
      <div className={styles.quickLinks}>
        {[
          { icon: '📝', label: 'My Notes', to: '/notes', desc: 'Apne notes dekho aur banao' },
          { icon: '🏆', label: 'Leaderboard', to: '/leaderboard', desc: 'Duniya mein kahan ho?' },
          { icon: '💪', label: 'Final Lab', to: '/lab/phase1_final', desc: 'Combined practice exercises' },
        ].map(q => (
          <div key={q.label} className={styles.quickCard} onClick={() => navigate(q.to)}>
            <span style={{ fontSize: 24 }}>{q.icon}</span>
            <div>
              <p style={{ fontWeight: 500, fontSize: 14 }}>{q.label}</p>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{q.desc}</p>
            </div>
            <span style={{ marginLeft: 'auto', color: 'var(--text-muted)' }}>→</span>
          </div>
        ))}
      </div>
    </div>
  );
}
