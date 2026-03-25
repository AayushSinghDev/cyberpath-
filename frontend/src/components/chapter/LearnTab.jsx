import styles from './LearnTab.module.css';

export default function LearnTab({ sections, onNext }) {
  if (!sections?.length) return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
      <p style={{ fontSize: 40, marginBottom: 12 }}>📚</p>
      <p>Chapter content loading ho raha hai database se...</p>
    </div>
  );

  return (
    <div className={styles.wrap}>
      {sections.map((sec, i) => (
        <div key={i} className={styles.section}>
          <h2 className={styles.heading}>{sec.heading}</h2>

          {sec.content && (
            <div className={styles.prose} dangerouslySetInnerHTML={{ __html: sec.content }} />
          )}

          {sec.analogy && (
            <div className={styles.analogyBox}>
              <div className={styles.analogyLabel}>{sec.analogy.label || '💡 Real Life Example'}</div>
              <p>{sec.analogy.text}</p>
            </div>
          )}

          {sec.points?.length > 0 && (
            <ul className={styles.points}>
              {sec.points.map((pt, pi) => (
                <li key={pi} className={styles.point}>
                  <span className={styles.pointDot} />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          )}

          {sec.code && (
            <div className={styles.codeWrap}>
              <div className={styles.codeHeader}>
                <span>Terminal / Command Line</span>
                <button
                  className={styles.copyBtn}
                  onClick={() => navigator.clipboard.writeText(sec.code).then(() => {})}
                >
                  Copy
                </button>
              </div>
              <pre><code>{sec.code}</code></pre>
            </div>
          )}

          {sec.extra && (
            <div className={styles.prose} dangerouslySetInnerHTML={{ __html: sec.extra }} />
          )}

          {sec.hacking && (
            <div className={styles.hackingBox} dangerouslySetInnerHTML={{ __html: sec.hacking }} />
          )}

          {sec.table && (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>{sec.table[0].map((h, hi) => <th key={hi}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {sec.table.slice(1).map((row, ri) => (
                    <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}

      <div className={styles.nextWrap}>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>
          Sab padh liya? Ab MCQ test do! ✅
        </p>
        <button className="btn btn-primary" onClick={onNext} style={{ padding: '12px 28px', fontSize: 15 }}>
          MCQ Test Shuru Karo →
        </button>
      </div>
    </div>
  );
}
