import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { labsAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import styles from './LabPage.module.css';

// Lab definitions — in production, fetch from backend
const LABS = {
  phase1_final: {
    title: 'Phase 1 — Combined Final Lab',
    subtitle: 'Networking + Linux + Python + Recon — sab ek saath',
    description: 'Yeh final lab hai Phase 1 ka. Saare concepts ek saath use karne hain. Ek ek task carefully complete karo aur output note karo.',
    xp: 300,
    tasks: [
      {
        id: 'task_01', title: 'Network Reconnaissance Setup',
        category: 'Networking',
        difficulty: 'Beginner',
        desc: 'Apne local network ka complete scan karo aur results document karo.',
        steps: [
          'Terminal open karo Kali Linux mein',
          'ifconfig ya ip addr show — apna IP aur subnet note karo',
          'nmap -sn 192.168.1.0/24 — live hosts dhundo (apna actual subnet use karo)',
          'Results ek file mein save karo: nmap -sn 192.168.1.0/24 > hosts.txt',
          'cat hosts.txt — results verify karo',
        ],
        cmd: 'ifconfig\nnmap -sn 192.168.1.0/24 > hosts.txt\ncat hosts.txt',
        verify: 'Kitne hosts mile? IP address list paste karo ya "X hosts found" likhao.'
      },
      {
        id: 'task_02', title: 'Port Scanning & Service Detection',
        category: 'Networking',
        difficulty: 'Beginner',
        desc: 'Target host (VM ya localhost) ke ports scan karo aur services identify karo.',
        steps: [
          'nmap -sV localhost — service version detection',
          'nmap -A localhost — aggressive scan (OS detection + scripts)',
          'nmap -p 1-1000 localhost — first 1000 ports',
          'Open ports list karo aur har port ki service note karo',
          'Kaunsa port most dangerous lagta hai? Kyun?'
        ],
        cmd: 'nmap -sV localhost\nnmap -A localhost\nnmap -p 1-1000 localhost',
        verify: 'Open ports aur unki services list karo (e.g., 22/tcp open ssh OpenSSH 8.9)'
      },
      {
        id: 'task_03', title: 'Linux File System Forensics',
        category: 'Linux',
        difficulty: 'Intermediate',
        desc: 'System ke important files dhundo aur analyze karo — real forensics jaise.',
        steps: [
          'find / -name "*.log" -mtime -1 2>/dev/null — last 24 hours ke logs',
          'find / -perm -4000 2>/dev/null — SUID files dhundo',
          'cat /etc/passwd | cut -d: -f1 — all users list karo',
          'last | head -20 — recent login history dekho',
          'ps aux | grep -v grep — running processes check karo',
        ],
        cmd: 'find / -perm -4000 2>/dev/null\ncat /etc/passwd | cut -d: -f1\nlast | head -20\nps aux | head -20',
        verify: 'SUID files list karo. Kaunse files potentially dangerous hain?'
      },
      {
        id: 'task_04', title: 'Python Port Scanner Build Karo',
        category: 'Python',
        difficulty: 'Intermediate',
        desc: 'Apna custom port scanner Python mein banao — Nmap ka chhota bhai!',
        steps: [
          'nano port_scanner.py — new file banao',
          'Neeche diya gaya code likhao',
          'python3 port_scanner.py — run karo',
          'Output note karo — kaunse ports open hain?',
          'Code mein modify karo: range(1, 100) se range(1, 1025) karo',
        ],
        cmd: `# port_scanner.py\nimport socket\nimport sys\nfrom datetime import datetime\n\nhost = "localhost"\nprint(f"Scanning {host} at {datetime.now()}")\nprint("-" * 50)\n\nfor port in range(1, 1025):\n    sock = socket.socket()\n    sock.settimeout(0.5)\n    result = sock.connect_ex((host, port))\n    if result == 0:\n        try:\n            service = socket.getservbyport(port)\n        except:\n            service = "unknown"\n        print(f"Port {port:5d}/tcp  OPEN  {service}")\n    sock.close()\n\nprint("Scan complete!")`,
        verify: 'Script run karo aur output paste karo. Kaunse ports khule hain?'
      },
      {
        id: 'task_05', title: 'Google Dork Reconnaissance',
        category: 'OSINT',
        difficulty: 'Beginner',
        desc: 'Google Dorks se public information gather karo — legal OSINT practice.',
        steps: [
          'Google.com kholo (browser mein)',
          'Search karo: site:github.com "api_key" OR "password" language:python',
          'Search karo: intitle:"index of" "backup" site:edu',
          'Search karo: filetype:sql "INSERT INTO users" "password"',
          'Results note karo — kya kuch sensitive mila?',
          'IMPORTANT: Sirf observe karo, koi file download ya access mat karo!'
        ],
        cmd: `# Google Search Queries (browser mein copy karo)\nsite:github.com "api_key" OR "secret_key" language:python\nintitle:"index of" "backup" filetype:zip\nfiletype:sql "INSERT INTO users" "password"\nsite:pastebin.com "password" "email"`,
        verify: 'Kaunsi query se sabse zyada interesting results mile? Kya observations hain?'
      },
      {
        id: 'task_06', title: 'Web Headers Analysis',
        category: 'OSINT + Python',
        difficulty: 'Intermediate',
        desc: 'Python se multiple websites ke headers analyze karo — information disclosure dhundo.',
        steps: [
          'nano headers_analyzer.py — file banao',
          'Neeche diya gaya code likhao',
          'python3 headers_analyzer.py — run karo',
          'Kaunsi site sabse zyada information leak kar rahi hai?',
          'Server, X-Powered-By headers note karo'
        ],
        cmd: `# headers_analyzer.py\nimport requests\n\ntargets = [\n    "http://httpbin.org",\n    "http://example.com",\n    "http://testphp.vulnweb.com",\n]\n\nINTERESTING = ["Server","X-Powered-By","X-AspNet-Version","X-Generator","Via"]\n\nfor url in targets:\n    print(f"\\n{'='*50}")\n    print(f"Target: {url}")\n    try:\n        r = requests.get(url, timeout=5)\n        print(f"Status: {r.status_code}")\n        for h in INTERESTING:\n            if h in r.headers:\n                print(f"  {h}: {r.headers[h]}")\n    except Exception as e:\n        print(f"  Error: {e}")`,
        verify: 'Kaunsi site ne Server ya X-Powered-By header reveal kiya? Woh information kaise exploitable ho sakti hai?'
      },
    ]
  }
};

export default function LabPage() {
  const { labId } = useParams();
  const navigate = useNavigate();
  const { updateUser, user } = useAuth();
  const lab = LABS[labId];

  const [submissions, setSubmissions] = useState({});
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState(0);

  useEffect(() => {
    if (!lab) { navigate('/dashboard'); return; }
    labsAPI.getProgress(labId)
      .then(res => {
        const map = {};
        res.data.submissions.forEach(s => { map[s.task_id] = s; });
        setSubmissions(map);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [labId]);

  const submitTask = async (taskId, status) => {
    const note = notes[taskId] || '';
    if (!note.trim()) { toast.error('Pehle output/observation likhao!'); return; }
    try {
      await labsAPI.submit({ lab_id: labId, task_id: taskId, status, user_output: note });
      setSubmissions(s => ({ ...s, [taskId]: { status, user_output: note } }));
      if (status === 'passed') {
        toast.success('Task complete! +20 XP 🎉');
        updateUser({ xp_points: (user?.xp_points || 0) + 20 });
      }
    } catch { toast.error('Submit failed'); }
  };

  if (!lab) return null;
  if (loading) return <div className={styles.loading}><div className={styles.spinner}/></div>;

  const completedCount = Object.values(submissions).filter(s => s.status === 'passed').length;
  const allDone = completedCount === lab.tasks.length;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate('/dashboard')}>← Dashboard</button>
        <div className={styles.headerContent}>
          <div className={styles.labBadge}>🧪 Final Lab · {lab.xp} XP</div>
          <h1>{lab.title}</h1>
          <p>{lab.description}</p>
        </div>
        <div className={styles.labProgress}>
          <div className={styles.lpNum}>{completedCount}/{lab.tasks.length}</div>
          <div className={styles.lpLabel}>Tasks Done</div>
          <div className="progress-bar" style={{ marginTop: 8 }}>
            <div className="progress-fill" style={{ width: `${(completedCount / lab.tasks.length) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className={styles.body}>
        {/* Task list sidebar */}
        <div className={styles.taskList}>
          {lab.tasks.map((t, i) => {
            const sub = submissions[t.id];
            const done = sub?.status === 'passed';
            return (
              <button
                key={t.id}
                className={`${styles.taskItem} ${activeTask === i ? styles.taskActive : ''} ${done ? styles.taskDone : ''}`}
                onClick={() => setActiveTask(i)}
              >
                <span className={styles.taskStatusDot}>{done ? '✓' : i + 1}</span>
                <div className={styles.taskItemInfo}>
                  <p className={styles.taskItemTitle}>{t.title}</p>
                  <span className={`badge badge-${t.difficulty === 'Beginner' ? 'green' : 'amber'}`} style={{ fontSize: 10 }}>{t.difficulty}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active task */}
        <div className={styles.taskContent}>
          {(() => {
            const task = lab.tasks[activeTask];
            const sub = submissions[task.id];
            const done = sub?.status === 'passed';
            return (
              <div>
                <div className={styles.taskHeader}>
                  <div className={styles.taskMeta}>
                    <span className={`badge badge-blue`}>{task.category}</span>
                    <span className={`badge badge-${task.difficulty === 'Beginner' ? 'green' : 'amber'}`}>{task.difficulty}</span>
                    {done && <span className="badge badge-green">✓ Complete</span>}
                  </div>
                  <h2 className={styles.taskTitle}>Task {activeTask + 1}: {task.title}</h2>
                  <p className={styles.taskDesc}>{task.desc}</p>
                </div>

                <div className={styles.stepsSection}>
                  <h3>Steps</h3>
                  {task.steps.map((s, si) => (
                    <div key={si} className={styles.taskStep}>
                      <div className={styles.taskStepNum}>{si + 1}</div>
                      <p>{s}</p>
                    </div>
                  ))}
                </div>

                <div className={styles.cmdSection}>
                  <div className={styles.cmdHeader}>
                    <span>$ Kali Linux Commands</span>
                    <button className={styles.copyBtn} onClick={() => { navigator.clipboard.writeText(task.cmd); toast.success('Copied!'); }}>Copy All</button>
                  </div>
                  <pre><code>{task.cmd}</code></pre>
                </div>

                <div className={styles.outputSection}>
                  <h3>Apna Output / Observations Likhao</h3>
                  <p className={styles.verifyHint}>✍️ {task.verify}</p>
                  <textarea
                    className={styles.outputBox}
                    rows={5}
                    placeholder="Yahan apna output ya observations likhao..."
                    value={notes[task.id] || sub?.user_output || ''}
                    onChange={e => setNotes(n => ({ ...n, [task.id]: e.target.value }))}
                    disabled={done}
                  />
                  {!done ? (
                    <div className={styles.submitRow}>
                      <button className="btn btn-primary" onClick={() => submitTask(task.id, 'passed')} style={{ flex: 1, justifyContent: 'center' }}>
                        ✓ Task Complete Karo (+20 XP)
                      </button>
                    </div>
                  ) : (
                    <div className={styles.doneBanner}>🏆 Task Complete! Agla task try karo.</div>
                  )}
                </div>

                {/* Navigation */}
                <div className={styles.taskNav}>
                  {activeTask > 0 && <button className="btn" onClick={() => setActiveTask(i => i - 1)}>← Previous</button>}
                  {activeTask < lab.tasks.length - 1 && (
                    <button className="btn btn-primary" style={{ marginLeft: 'auto' }} onClick={() => setActiveTask(i => i + 1)}>Next Task →</button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {allDone && (
        <div className={styles.completeBanner}>
          <span style={{ fontSize: 40 }}>🏆</span>
          <div>
            <h2>Lab Complete! Shabash!</h2>
            <p>Saare {lab.tasks.length} tasks done — tu ek real hacker ban raha hai!</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Dashboard Pe Jao →</button>
        </div>
      )}
    </div>
  );
}
