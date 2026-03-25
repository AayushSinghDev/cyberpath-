import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import styles from './AuthPage.module.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setError('Dono passwords match nahi kar rahe!');
      return;
    }
    if (form.password.length < 8) {
      setError('Password kam se kam 8 characters ka hona chahiye');
      return;
    }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Welcome to CyberPath! 🎉 Seekhna shuru karo!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const strength = form.password.length === 0 ? 0
    : form.password.length < 8 ? 1
    : form.password.length < 12 ? 2 : 3;
  const strengthLabel = ['', 'Weak', 'Good', 'Strong'];
  const strengthColor = ['', 'var(--red)', 'var(--amber)', 'var(--green)'];

  return (
    <div className={styles.page}>
      <div className={styles.left}>
        <div className={styles.brand}>
          <div className={styles.logo}>🛡️</div>
          <h1>CyberPath</h1>
          <p>Free mein cybersecurity seekho — 0 se Industry Expert tak ka safar shuru karo aaj se!</p>
        </div>
        <div className={styles.stats}>
          {[['10+', 'Chapters'], ['50+', 'MCQ Questions'], ['30+', 'Lab Exercises'], ['100%', 'Free']].map(([n, l]) => (
            <div className={styles.stat} key={l}>
              <strong>{n}</strong><span>{l}</span>
            </div>
          ))}
        </div>
        <div className={styles.quote}>
          <p>"Cybersecurity mein career banana hai? Sahi jagah aaye ho. Ek chapter ek din — 3 mahine mein job ready!"</p>
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.formCard}>
          <div className={styles.formHeader}>
            <h2>Account banao — free! 🚀</h2>
            <p>Apna cybersecurity safar aaj se shuru karo</p>
          </div>

          <form onSubmit={handle}>
            <div className="form-group">
              <label>Tera naam</label>
              <input
                type="text"
                placeholder="Rahul Sharma"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                required autoFocus
              />
            </div>
            <div className="form-group">
              <label>Email address</label>
              <input
                type="email"
                placeholder="apna@email.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label>Password banao</label>
              <input
                type="password"
                placeholder="kam se kam 8 characters"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required
              />
              {form.password.length > 0 && (
                <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ flex: 1, height: 4, background: 'var(--gray-200)', borderRadius: 2 }}>
                    <div style={{ width: `${(strength / 3) * 100}%`, height: '100%', background: strengthColor[strength], borderRadius: 2, transition: 'width 0.3s' }} />
                  </div>
                  <span style={{ fontSize: 12, color: strengthColor[strength], fontWeight: 500 }}>{strengthLabel[strength]}</span>
                </div>
              )}
            </div>
            <div className="form-group">
              <label>Password confirm karo</label>
              <input
                type="password"
                placeholder="same password dobara"
                value={form.confirm}
                onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
                required
              />
              {form.confirm && form.password !== form.confirm && (
                <p className="form-error">Passwords match nahi kar rahe</p>
              )}
            </div>

            {error && <div className={styles.errorBox}>⚠️ {error}</div>}

            <button type="submit" className={`btn btn-primary ${styles.submitBtn}`} disabled={loading}>
              {loading ? 'Creating account...' : 'Account Banao — Free! →'}
            </button>
          </form>

          <p className={styles.switchLink}>
            Already account hai? <Link to="/login">Login karo</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
