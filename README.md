# 🛡️ CyberPath — Cybersecurity Learning Platform

> Cybersecurity seekho — 0 se Industry Expert tak. Hindi/Hinglish mein, real examples ke saath.

## Tech Stack
- **Frontend**: React 18 + Vite + React Router
- **Backend**: Node.js + Express
- **Database**: MySQL 8+
- **Auth**: JWT (jsonwebtoken) + bcrypt

---

## ⚡ Quick Setup — Step by Step

### 1. MySQL Database Setup

```sql
-- MySQL mein login karo
mysql -u root -p

-- Database aur tables banao
source /path/to/cyberpath/database/schema.sql
```

### 2. Backend Setup

```bash
cd cyberpath/backend

# Dependencies install karo
npm install

# .env file banao
cp .env.example .env
nano .env   # apni MySQL details daalo

# .env ka content:
# DB_HOST=localhost
# DB_USER=root
# DB_PASS=apna_mysql_password
# DB_NAME=cyberpath
# JWT_SECRET=ek_lamba_random_string_yahan_daalo
# FRONTEND_URL=http://localhost:5173

# Chapters seed karo (database mein content daalo)
node scripts/seedChapters.js

# Server start karo
npm run dev
# Backend http://localhost:5000 pe chalega
```

### 3. Frontend Setup

```bash
cd cyberpath/frontend

# Dependencies install karo
npm install

# Start karo
npm run dev
# Frontend http://localhost:5173 pe chalega
```

### 4. Browser mein kholo

```
http://localhost:5173
```

---

## 📁 Project Structure

```
cyberpath/
├── backend/
│   ├── server.js              # Main Express server
│   ├── db.js                  # MySQL connection pool
│   ├── .env.example           # Environment variables template
│   ├── middleware/
│   │   └── authMiddleware.js  # JWT auth check
│   ├── routes/
│   │   ├── auth.js            # Register, Login, Logout
│   │   ├── chapters.js        # Chapter content + unlock logic
│   │   ├── progress.js        # MCQ submit, Exercise mark, XP
│   │   ├── notes.js           # Personal notes CRUD
│   │   ├── labs.js            # Lab task submissions
│   │   ├── leaderboard.js     # XP rankings
│   │   └── admin.js           # Content management
│   └── scripts/
│       └── seedChapters.js    # Database ko chapters se populate karo
│
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx            # Main app + routing
│       ├── main.jsx
│       ├── api/
│       │   └── index.js       # All API calls (axios)
│       ├── context/
│       │   └── AuthContext.jsx # Global auth state
│       ├── styles/
│       │   └── globals.css    # Design system
│       ├── pages/
│       │   ├── LoginPage.jsx
│       │   ├── RegisterPage.jsx
│       │   ├── DashboardPage.jsx
│       │   ├── ChapterPage.jsx    # Learn + MCQ + Exercises
│       │   ├── NotesPage.jsx      # Notes workspace
│       │   ├── LabPage.jsx        # Combined final lab
│       │   ├── LeaderboardPage.jsx
│       │   └── ProfilePage.jsx
│       └── components/
│           ├── layout/
│           │   ├── AppLayout.jsx  # Main layout
│           │   └── Sidebar.jsx    # Navigation sidebar
│           └── chapter/
│               ├── LearnTab.jsx   # Content renderer
│               ├── MCQTab.jsx     # MCQ with instant feedback
│               └── ExerciseTab.jsx # Exercises with mark as done
│
└── database/
    └── schema.sql             # All 8 tables
```

---

## 🗄️ Database Tables

| Table | Purpose |
|-------|---------|
| `users` | Account, XP, streak |
| `chapters` | Content stored as JSON |
| `user_progress` | Per-chapter MCQ + exercise progress |
| `mcq_attempts` | All MCQ attempts history |
| `notes` | Personal notes |
| `practice_notes` | Command/code workspace |
| `lab_submissions` | Final lab task completions |
| `xp_log` | XP earning history |

---

## 🎮 Features

### For Students
- ✅ Register / Login with JWT auth
- 📚 Chapter-wise learning (content + MCQ + exercises)
- 🔒 Chapter unlock system — next chapter tab jab complete ho
- 📝 MCQ with instant feedback aur explanation
- 💻 Hands-on exercises with step-by-step guide
- ⚡ XP system — chapters, MCQ, exercises se earn karo
- 🔥 Daily streak tracking
- 📓 Personal notes workspace
- 💻 Practice/command workspace
- 🧪 Combined final lab with multi-chapter tasks
- 🏆 Leaderboard
- 👤 Profile with achievements aur level system

### For Admin
- Content management API (`/api/admin/chapters`)
- User management
- Platform stats

---

## 🚀 Naya Chapter Add Kaise Karein?

`seedChapters.js` mein CHAPTERS array mein naya object add karo:

```javascript
{
  phase_number: 2,
  phase_label: 'Phase 2 — Ethical Hacking',
  title: 'Metasploit Framework',
  icon: '⚔️',
  estimated_time: '60 min',
  order_index: 6,
  xp_reward: 150,
  intro: 'Metasploit duniya ka most powerful exploitation framework hai...',
  content: [ /* sections array */ ],
  mcqs: [ /* questions array */ ],
  exercises: [ /* exercises array */ ]
}
```

Phir:
```bash
node scripts/seedChapters.js
```

---

## 🌐 Production Deploy

### Backend (any VPS)
```bash
npm install -g pm2
pm2 start server.js --name cyberpath-backend
```

### Frontend (Vercel/Netlify)
```bash
npm run build
# dist/ folder ko deploy karo
```

### Environment
- Production mein `.env` mein `JWT_SECRET` strong random string daalo
- HTTPS use karo
- MySQL credentials secure rakho

---

## 📞 Support

Koi bhi problem aaye toh:
1. `console.log` se debug karo
2. MySQL connection check karo: `mysql -u root -p -e "USE cyberpath; SHOW TABLES;"`
3. Backend logs dekho: `pm2 logs cyberpath-backend`
