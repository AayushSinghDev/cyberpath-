import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import styles from './AuthPage.module.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! 🔐');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.left}>
        <div className={styles.brand}>
          <div className={styles.logo}>🛡️</div>
          <h1>CyberPath</h1>
          <p>Cybersecurity sikhne ka sabse aasaan tarika — Hindi mein, real examples ke saath.</p>
        </div>
        <div className={styles.features}>
          {[
            ['📚', 'Chapter-wise learning', 'Basic se advance tak, sab kuch covered'],
            ['✅', 'MCQ Tests', 'Har chapter ke baad khud check karo'],
            ['💻', 'Hands-on Labs', 'Real world practice exercises'],
            ['🏆', 'XP & Leaderboard', 'Doston ke saath compete karo'],
          ].map(([icon, title, desc]) => (
            <div className={styles.feature} key={title}>
              <span className={styles.featureIcon}>{icon}</span>
              <div>
                <strong>{title}</strong>
                <p>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.formCard}>
          <div className={styles.formHeader}>
            <h2>Wapas aao! 👋</h2>
            <p>Apna account login karo aur seekhna continue karo</p>
          </div>

          <form onSubmit={handle}>
            <div className="form-group">
              <label>Email address</label>
              <input
                type="email"
                placeholder="apna@email.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required
              />
            </div>

            {error && (
              <div className={styles.errorBox}>
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              className={`btn btn-primary ${styles.submitBtn}`}
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login Karo →'}
            </button>
          </form>

          <div className={styles.divider}><span>ya</span></div>

          <div className={styles.demoBox}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
              Demo account try karo:
            </p>
            <button
              className="btn btn-sm"
              style={{ width: '100%' }}
              onClick={() => setForm({ email: 'demo@cyberpath.local', password: 'demo1234' })}
            >
              Demo credentials fill karo
            </button>
          </div>

          <p className={styles.switchLink}>
            Account nahi hai?{' '}
            <Link to="/register">Register karo — free hai!</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
