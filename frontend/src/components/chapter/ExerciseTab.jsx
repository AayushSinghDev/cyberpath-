import styles from './ExerciseTab.module.css';

export default function ExerciseTab({ exercises, exercisesDone, mcqPassed, chapterCompleted, onMark, onNext }) {
  const totalDone = Object.values(exercisesDone).filter(Boolean).length;
  const allDone = exercises.length > 0 && totalDone === exercises.length;

  if (!exercises?.length) return (
    <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>
      <p style={{ fontSize: 36, marginBottom: 12 }}>💻</p>
      <p>Is chapter ke exercises available nahi hain abhi.</p>
    </div>
  );

  return (
    <div className={styles.wrap}>
      <div className={styles.topBar}>
        <div>
          <h2 className={styles.title}>Hands-on Exercises</h2>
          <p className={styles.sub}>Yeh exercises Kali Linux mein karo. Ek ek step follow karo.</p>
        </div>
        <div className={styles.progress}>
          <span className={styles.progressNum}>{totalDone}/{exercises.length}</span>
          <span className={styles.progressLabel}>Done</span>
        </div>
      </div>

      {!mcqPassed && (
        <div className={styles.lockNotice}>
          ⚠️ Pehle MCQ test pass karo (60%+), phir exercises mark hogi as complete
        </div>
      )}

      <div className={styles.exercises}>
        {exercises.map((ex, ei) => {
          const done = !!exercisesDone[ei];
          return (
            <div key={ei} className={`${styles.card} ${done ? styles.cardDone : ''}`}>
              <div className={styles.cardHeader}>
                <div className={styles.cardNum}>{ei + 1}</div>
                <div className={styles.cardMeta}>
                  <h3 className={styles.cardTitle}>{ex.title}</h3>
                  <p className={styles.cardDesc}>{ex.desc}</p>
                </div>
                {done && <span className={styles.doneTag}>✓ Done</span>}
              </div>

              <div className={styles.steps}>
                {ex.steps?.map((step, si) => (
                  <div key={si} className={styles.step}>
                    <div className={styles.stepNum}>{si + 1}</div>
                    <p className={styles.stepText}>{step}</p>
                  </div>
                ))}
              </div>

              {ex.cmd && (
                <div className={styles.cmdBlock}>
                  <div className={styles.cmdHeader}>
                    <span>$ Kali Linux Terminal</span>
                    <button
                      className={styles.copyBtn}
                      onClick={() => navigator.clipboard.writeText(ex.cmd)}
                    >Copy</button>
                  </div>
                  <pre><code>{ex.cmd}</code></pre>
                </div>
              )}

              {ex.note && (
                <div className={styles.note}>
                  <strong>Note:</strong> {ex.note}
                </div>
              )}

              {!done ? (
                <button
                  className={`btn ${!mcqPassed ? 'btn-disabled' : 'btn-primary'} ${styles.markBtn}`}
                  disabled={!mcqPassed}
                  onClick={() => mcqPassed && onMark(ei)}
                >
                  {mcqPassed ? '✓ Mark as Done' : '🔒 MCQ Pass Karo Pehle'}
                </button>
              ) : (
                <div className={styles.completedRow}>
                  <span className={styles.completedBadge}>✓ Completed!</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {allDone && mcqPassed && (
        <div className={styles.chapterComplete}>
          <div className={styles.completeIcon}>🏆</div>
          <h2>Chapter Complete!</h2>
          <p>MCQ aur saari exercises done — next chapter unlock ho gaya!</p>
          <button className="btn btn-primary" onClick={onNext} style={{ padding: '12px 28px', fontSize: 15 }}>
            Dashboard Pe Jao →
          </button>
        </div>
      )}
    </div>
  );
}
