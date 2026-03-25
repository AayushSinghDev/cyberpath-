import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { chaptersAPI, progressAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import LearnTab from '../components/chapter/LearnTab';
import MCQTab from '../components/chapter/MCQTab';
import ExerciseTab from '../components/chapter/ExerciseTab';
import styles from './ChapterPage.module.css';

export default function ChapterPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { updateUser, user } = useAuth();
  const [chapter, setChapter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('learn');
  const [progress, setProgress] = useState({ mcq_passed: false, all_exercises_done: false, chapter_completed: false, mcq_score: 0, exercises_done: {} });

  useEffect(() => {
    setLoading(true);
    setTab('learn');
    chaptersAPI.getOne(id)
      .then(res => {
        setChapter(res.data.chapter);
        setProgress(res.data.chapter.progress || {});
      })
      .catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleMCQSubmit = async (answers, score, correct, total) => {
    try {
      const res = await progressAPI.submitMCQ({ chapter_id: parseInt(id), answers, score, correct_count: correct, total_questions: total });
      const { passed, xp_gained } = res.data;
      setProgress(p => ({ ...p, mcq_passed: passed, mcq_score: Math.max(p.mcq_score || 0, score) }));
      if (xp_gained > 0) {
        updateUser({ xp_points: (user?.xp_points || 0) + xp_gained });
        toast.success(`+${xp_gained} XP earned! 🎉`);
      }
      if (passed) toast.success('MCQ Passed! 🏆 Ab exercises karo!');
      else toast.error(`Score: ${score}%. 60% chahiye pass hone ke liye.`);
      return passed;
    } catch { toast.error('Failed to save result'); return false; }
  };

  const handleExerciseDone = async (exerciseIndex) => {
    try {
      const res = await progressAPI.markExercise({ chapter_id: parseInt(id), exercise_index: exerciseIndex });
      const { exercises_done, all_done, xp_gained } = res.data;
      setProgress(p => ({ ...p, exercises_done, all_exercises_done: all_done }));
      if (all_done) {
        toast.success('Saari exercises complete! Chapter done ho gaya! 🎉');
        setProgress(p => ({ ...p, chapter_completed: true }));
      }
      if (xp_gained > 0) updateUser({ xp_points: (user?.xp_points || 0) + xp_gained });
    } catch { toast.error('Failed to save progress'); }
  };

  if (loading) return <div className={styles.loading}><div className={styles.spinner} /><p>Loading chapter...</p></div>;
  if (!chapter) return null;

  const TABS = [
    { key: 'learn', label: '📖 Seekho', always: true },
    { key: 'mcq', label: '📝 MCQ Test', always: true },
    { key: 'exercise', label: '💻 Exercises', always: true },
  ];

  return (
    <div className={styles.page}>
      {/* Chapter header */}
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate('/dashboard')}>← Dashboard</button>
        <div className={styles.headerContent}>
          <div className={styles.badge}>
            <span>{chapter.phase_label}</span>
            <span>·</span>
            <span>⏱ {chapter.estimated_time}</span>
            <span>·</span>
            <span>+{chapter.xp_reward} XP</span>
          </div>
          <h1 className={styles.title}>{chapter.icon} {chapter.title}</h1>
          <p className={styles.intro}>{chapter.intro}</p>
        </div>
        {/* Progress pills */}
        <div className={styles.statusPills}>
          <span className={`${styles.pill} ${progress.mcq_passed ? styles.pillDone : ''}`}>
            {progress.mcq_passed ? '✓' : '○'} MCQ {progress.mcq_score ? `(${progress.mcq_score}%)` : ''}
          </span>
          <span className={`${styles.pill} ${progress.all_exercises_done ? styles.pillDone : ''}`}>
            {progress.all_exercises_done ? '✓' : '○'} Exercises
          </span>
          {progress.chapter_completed && (
            <span className={`${styles.pill} ${styles.pillComplete}`}>🏆 Complete!</span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        {TABS.map(t => (
          <button
            key={t.key}
            className={`${styles.tab} ${tab === t.key ? styles.tabActive : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className={styles.content}>
        {tab === 'learn' && (
          <LearnTab
            sections={chapter.content || []}
            onNext={() => setTab('mcq')}
          />
        )}
        {tab === 'mcq' && (
          <MCQTab
            mcqs={chapter.mcqs || []}
            chapterId={chapter.id}
            initialPassed={progress.mcq_passed}
            initialScore={progress.mcq_score}
            onSubmit={handleMCQSubmit}
            onGoExercises={() => setTab('exercise')}
          />
        )}
        {tab === 'exercise' && (
          <ExerciseTab
            exercises={chapter.exercises || []}
            exercisesDone={progress.exercises_done || {}}
            mcqPassed={progress.mcq_passed}
            chapterCompleted={progress.chapter_completed}
            onMark={handleExerciseDone}
            onNext={() => navigate('/dashboard')}
          />
        )}
      </div>
    </div>
  );
}
