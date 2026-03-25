import { useState } from 'react';
import styles from './MCQTab.module.css';

export default function MCQTab({ mcqs, initialPassed, initialScore, onSubmit, onGoExercises }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(initialScore || 0);
  const [passed, setPassed] = useState(initialPassed || false);
  const [loading, setLoading] = useState(false);

  const answered = Object.keys(answers).length;
  const allAnswered = answered === mcqs.length;

  const handleAnswer = (qi, oi) => {
    if (submitted) return;
    setAnswers(a => ({ ...a, [qi]: oi }));
  };

  const handleSubmit = async () => {
    if (!allAnswered || loading) return;
    setLoading(true);
    let correct = 0;
    mcqs.forEach((q, qi) => { if (answers[qi] === q.correct) correct++; });
    const sc = Math.round((correct / mcqs.length) * 100);
    setScore(sc);
    const pass = await onSubmit(answers, sc, correct, mcqs.length);
    setPassed(pass);
    setSubmitted(true);
    setLoading(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
    setScore(0);
    setPassed(false);
  };

  if (!mcqs?.length) return (
    <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>
      <p>MCQ questions is chapter ke liye available nahi hain abhi.</p>
    </div>
  );

  if (submitted) {
    return (
      <div className={styles.resultWrap}>
        <div className={`${styles.scoreCircle} ${passed ? styles.scorePass : styles.scoreFail}`}>
          <span className={styles.scoreNum}>{score}%</span>
          <span className={styles.scoreLabel}>{passed ? 'Passed! 🎉' : 'Failed'}</span>
        </div>
        <h2 className={styles.resultTitle}>
          {passed ? 'Bahut badhiya! MCQ pass ho gaya!' : 'Thoda aur padho, phir try karo'}
        </h2>
        <p className={styles.resultSub}>
          {passed
            ? `${mcqs.filter((q, qi) => answers[qi] === q.correct).length} / ${mcqs.length} correct — Excellent! Ab exercises karo.`
            : `${mcqs.filter((q, qi) => answers[qi] === q.correct).length} / ${mcqs.length} correct — 60% chahiye. Wapas padho.`}
        </p>
        <div className={styles.resultBtns}>
          {!passed && (
            <button className="btn" onClick={handleRetry}>↺ Dobara Try Karo</button>
          )}
          {passed && (
            <button className="btn btn-primary" onClick={onGoExercises}>
              Exercises Karo →
            </button>
          )}
        </div>

        {/* Review answers */}
        <div className={styles.reviewSection}>
          <h3 className={styles.reviewTitle}>Answer Review</h3>
          {mcqs.map((q, qi) => {
            const userAns = answers[qi];
            const correct = q.correct;
            const isCorrect = userAns === correct;
            return (
              <div key={qi} className={`${styles.reviewCard} ${isCorrect ? styles.reviewCorrect : styles.reviewWrong}`}>
                <div className={styles.reviewQ}>
                  <span className={`${styles.reviewIcon} ${isCorrect ? styles.iconCorrect : styles.iconWrong}`}>
                    {isCorrect ? '✓' : '✗'}
                  </span>
                  <span>Q{qi + 1}. {q.q}</span>
                </div>
                {!isCorrect && (
                  <p className={styles.reviewCorrectAns}>
                    ✓ Sahi jawab: {q.opts[correct]}
                  </p>
                )}
                <p className={styles.reviewExp}>{q.exp}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.topBar}>
        <h2 className={styles.topTitle}>MCQ Test — {mcqs.length} Questions</h2>
        <span className={styles.counter}>{answered}/{mcqs.length} answered</span>
      </div>
      <p className={styles.instruction}>Har question ka ek jawab choose karo. 60% se upar score karo pass hone ke liye.</p>

      {mcqs.map((q, qi) => (
        <div key={qi} className={styles.questionCard}>
          <p className={styles.questionText}>
            <span className={styles.qNum}>Q{qi + 1}</span>
            {q.q}
          </p>
          <div className={styles.options}>
            {q.opts.map((opt, oi) => (
              <button
                key={oi}
                className={`${styles.option} ${answers[qi] === oi ? styles.selected : ''}`}
                onClick={() => handleAnswer(qi, oi)}
              >
                <span className={styles.optLetter}>{String.fromCharCode(65 + oi)}</span>
                <span>{opt}</span>
              </button>
            ))}
          </div>
        </div>
      ))}

      <div className={styles.submitWrap}>
        {!allAnswered && (
          <p className={styles.submitHint}>{mcqs.length - answered} questions baaki hain...</p>
        )}
        <button
          className="btn btn-primary"
          style={{ padding: '13px 32px', fontSize: 15 }}
          onClick={handleSubmit}
          disabled={!allAnswered || loading}
        >
          {loading ? 'Submitting...' : 'Submit Karo →'}
        </button>
      </div>
    </div>
  );
}
