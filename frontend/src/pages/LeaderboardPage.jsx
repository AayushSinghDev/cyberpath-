import { useState, useEffect } from 'react';
import { leaderboardAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import styles from './LeaderboardPage.module.css';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [board, setBoard] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leaderboardAPI.get()
      .then(res => { setBoard(res.data.leaderboard); setMyRank(res.data.my_rank); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const initials = (name) => name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'U';

  if (loading) return <div className={styles.loading}><div className={styles.spinner}/></div>;

  const top3 = board.slice(0, 3);
  const rest = board.slice(3);

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1>🏆 Leaderboard</h1>
          <p>Dekhte hain kaun sabse zyada mehnat kar raha hai!</p>
        </div>
        {myRank && (
          <div className={styles.myRankCard}>
            <p className={styles.myRankLabel}>Tera Rank</p>
            <p className={styles.myRankNum}>#{myRank}</p>
          </div>
        )}
      </div>

      {/* Top 3 podium */}
      {top3.length >= 3 && (
        <div className={styles.podium}>
          {/* 2nd place */}
          <div className={`${styles.podiumItem} ${styles.p2}`}>
            <div className={styles.podiumAvatar} style={{ background: top3[1].avatar_color || '#534AB7' }}>
              {initials(top3[1].name)}
            </div>
            <p className={styles.podiumName}>{top3[1].name}</p>
            <p className={styles.podiumXP}>{top3[1].xp_points} XP</p>
            <div className={`${styles.podiumBlock} ${styles.pb2}`}>🥈</div>
          </div>
          {/* 1st place */}
          <div className={`${styles.podiumItem} ${styles.p1}`}>
            <div className={styles.podiumCrown}>👑</div>
            <div className={styles.podiumAvatar} style={{ background: top3[0].avatar_color || '#1D9E75', width: 60, height: 60, fontSize: 18 }}>
              {initials(top3[0].name)}
            </div>
            <p className={styles.podiumName}>{top3[0].name}</p>
            <p className={styles.podiumXP}>{top3[0].xp_points} XP</p>
            <div className={`${styles.podiumBlock} ${styles.pb1}`}>🥇</div>
          </div>
          {/* 3rd place */}
          <div className={`${styles.podiumItem} ${styles.p3}`}>
            <div className={styles.podiumAvatar} style={{ background: top3[2].avatar_color || '#D85A30' }}>
              {initials(top3[2].name)}
            </div>
            <p className={styles.podiumName}>{top3[2].name}</p>
            <p className={styles.podiumXP}>{top3[2].xp_points} XP</p>
            <div className={`${styles.podiumBlock} ${styles.pb3}`}>🥉</div>
          </div>
        </div>
      )}

      {/* Full table */}
      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Student</th>
              <th>XP Points</th>
              <th>Chapters</th>
              <th>Streak</th>
            </tr>
          </thead>
          <tbody>
            {board.map((entry, i) => {
              const isMe = entry.id === user?.id;
              return (
                <tr key={entry.id} className={`${isMe ? styles.myRow : ''}`}>
                  <td className={styles.rankCell}>
                    {i < 3 ? <span>{MEDALS[i]}</span> : <span className={styles.rankNum}>#{i + 1}</span>}
                  </td>
                  <td>
                    <div className={styles.userCell}>
                      <div className={styles.miniAvatar} style={{ background: entry.avatar_color || '#1D9E75' }}>
                        {initials(entry.name)}
                      </div>
                      <span className={styles.userName}>
                        {entry.name}
                        {isMe && <span className={styles.youBadge}>Tu</span>}
                      </span>
                    </div>
                  </td>
                  <td className={styles.xpCell}>
                    <span className={styles.xpBadge}>⚡ {entry.xp_points}</span>
                  </td>
                  <td className={styles.chaptersCell}>{entry.chapters_completed || 0} chapters</td>
                  <td>🔥 {entry.streak_days || 0} days</td>
                </tr>
              );
            })}
            {board.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Koi data nahi abhi — pehle student bano!</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.xpGuide}>
        <h3>XP Kaise Milti Hai?</h3>
        <div className={styles.xpGrid}>
          {[
            ['50 XP', 'MCQ first attempt pass'],
            ['30 XP', 'Saari exercises complete'],
            ['100+ XP', 'Chapter complete'],
            ['20 XP', 'Lab task complete'],
          ].map(([xp, desc]) => (
            <div key={xp} className={styles.xpItem}>
              <span className={styles.xpAmount}>{xp}</span>
              <span className={styles.xpDesc}>{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
