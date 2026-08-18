const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const db = new Database(path.join(__dirname, 'jobportal.db'));
db.pragma('foreign_keys = ON');

// ---------- SCHEMA ----------
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('admin','recruiter','candidate')) DEFAULT 'candidate',
  company TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  recruiter_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT NOT NULL,
  job_type TEXT NOT NULL CHECK(job_type IN ('Full-Time','Part-Time','Internship','Contract','Remote')),
  category TEXT,
  min_salary INTEGER,
  max_salary INTEGER,
  experience TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','closed')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (recruiter_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id INTEGER NOT NULL,
  candidate_id INTEGER NOT NULL,
  resume_text TEXT,
  cover_letter TEXT,
  status TEXT NOT NULL DEFAULT 'applied' CHECK(status IN ('applied','shortlisted','rejected','hired')),
  applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  FOREIGN KEY (candidate_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(job_id, candidate_id)
);
`);

// ---------- SEED DEFAULT ADMIN ----------
const adminExists = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@jobportal.com');
if (!adminExists) {
  const hash = bcrypt.hashSync('Admin@123', 10);
  db.prepare('INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)')
    .run('Super Admin', 'admin@jobportal.com', hash, 'admin');
  console.log('Seeded default admin -> admin@jobportal.com / Admin@123');
}

module.exports = db;
