import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { progressAPI } from '../api';
import styles from './ProfilePage.module.css';

const AVATAR_COLORS = ['#1D9E75', '#185FA5', '#534AB7', '#D85A30', '#D4537E', '#BA7517', '#639922'];

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [summary, setSummary] = useState(null);
  const [selectedColor, setSelectedColor] = useState(user?.avatar_color || '#1D9E75');

  useEffect(() => {
    progressAPI.getSummary().then(res => setSummary(res.data)).catch(() => {});
  }, []);

  const initials = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'U';
  const level = Math.floor((user?.xp_points || 0) / 500) + 1;
  const levelProgress = ((user?.xp_points || 0) % 500) / 500 * 100;
  const nextLevelXP = level * 500;

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>My Profile</h1>

      <div className={styles.layout}>
        {/* Left: profile card */}
        <div className={styles.profileCard}>
          <div className={styles.avatarWrap}>
            <div className={styles.avatar} style={{ background: selectedColor }}>
              {initials}
            </div>
            <div className={styles.levelBadge}>Lv.{level}</div>
          </div>

          <h2 className={styles.name}>{user?.name}</h2>
          <p className={styles.email}>{user?.email}</p>
          <span className={`badge ${user?.role === 'admin' ? 'badge-purple' : 'badge-green'}`}>
            {user?.role === 'admin' ? '⚙️ Admin' : '🎓 Student'}
          </span>

          <div className={styles.levelSection}>
            <div className={styles.levelHeader}>
              <span className={styles.levelLabel}>Level {level}</span>
              <span className={styles.levelXP}>{user?.xp_points || 0} / {nextLevelXP} XP</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${levelProgress}%` }} />
            </div>
            <p className={styles.levelHint}>{nextLevelXP - (user?.xp_points || 0)} XP aur chahiye Level {level + 1} ke liye</p>
          </div>

          {/* Avatar color picker */}
          <div className={styles.colorPicker}>
            <p className={styles.colorLabel}>Avatar Color</p>
            <div className={styles.colors}>
              {AVATAR_COLORS.map(c => (
                <button
                  key={c}
                  className={`${styles.colorBtn} ${selectedColor === c ? styles.colorSelected : ''}`}
                  style={{ background: c }}
                  onClick={() => { setSelectedColor(c); updateUser({ avatar_color: c }); }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: stats */}
        <div className={styles.statsWrap}>
          <div className={styles.statsGrid}>
            {[
              { label: 'XP Points', value: user?.xp_points || 0, icon: '⚡', color: 'amber' },
              { label: 'Day Streak', value: `${user?.streak_days || 0}`, icon: '🔥', color: 'red' },
              { label: 'Chapters Done', value: summary?.chapters_completed || 0, icon: '📚', color: 'green' },
              { label: 'Total Chapters', value: summary?.total_chapters || 0, icon: '🗂️', color: 'blue' },
            ].map(s => (
              <div key={s.label} className={`${styles.statCard} ${styles[`s_${s.color}`]}`}>
                <span className={styles.statIcon}>{s.icon}</span>
                <p className={styles.statValue}>{s.value}</p>
                <p className={styles.statLabel}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Achievements */}
          <div className={styles.achievementsCard}>
            <h3>Achievements</h3>
            <div className={styles.achievements}>
              {[
                { icon: '🌱', title: 'First Step', desc: 'Pehla chapter shuru kiya', earned: (summary?.chapters_completed || 0) >= 1 },
                { icon: '📝', title: 'Quiz Master', desc: 'MCQ pass kiya 90%+', earned: false },
                { icon: '🔥', title: 'On Fire', desc: '7 din ka streak', earned: (user?.streak_days || 0) >= 7 },
                { icon: '⚡', title: 'XP Hunter', desc: '500 XP earn kiya', earned: (user?.xp_points || 0) >= 500 },
                { icon: '🏆', title: 'Phase 1 Done', desc: 'Phase 1 complete', earned: (summary?.chapters_completed || 0) >= 5 },
                { icon: '🛡️', title: 'Cyber Guardian', desc: '1000 XP earn kiya', earned: (user?.xp_points || 0) >= 1000 },
              ].map(a => (
                <div key={a.title} className={`${styles.achievement} ${a.earned ? styles.achievementEarned : styles.achievementLocked}`}>
                  <span className={styles.achievementIcon}>{a.earned ? a.icon : '🔒'}</span>
                  <div>
                    <p className={styles.achievementTitle}>{a.title}</p>
                    <p className={styles.achievementDesc}>{a.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Account info */}
          <div className={styles.infoCard}>
            <h3>Account Info</h3>
            <div className={styles.infoRow}><span>Email</span><span>{user?.email}</span></div>
            <div className={styles.infoRow}><span>Member since</span><span>{new Date().getFullYear()}</span></div>
            <div className={styles.infoRow}><span>Role</span><span className={`badge ${user?.role === 'admin' ? 'badge-purple' : 'badge-green'}`}>{user?.role}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
