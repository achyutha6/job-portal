# Database Schema — JobPortal

Database engine: **SQLite** (file: `backend/db/jobportal.db`, auto-created on first run).

## Entity-Relationship Overview

```
users (1) ───< posts >─── (N) jobs
users (1) ───< applies >─── (N) applications
jobs  (1) ───< receives >─── (N) applications
```

- One **user** (recruiter/admin) can post many **jobs**.
- One **user** (candidate) can submit many **applications**.
- One **job** can receive many **applications**.
- A candidate can apply to a given job **only once** (enforced by a UNIQUE constraint).

## Tables

### `users`

| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | PRIMARY KEY, AUTOINCREMENT |
| name | TEXT | NOT NULL |
| email | TEXT | UNIQUE, NOT NULL |
| password | TEXT | NOT NULL (bcrypt hash) |
| role | TEXT | NOT NULL, CHECK IN ('admin','recruiter','candidate'), DEFAULT 'candidate' |
| company | TEXT | nullable (used by recruiters) |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP |

### `jobs`

| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | PRIMARY KEY, AUTOINCREMENT |
| recruiter_id | INTEGER | NOT NULL, FK → users(id) ON DELETE CASCADE |
| title | TEXT | NOT NULL |
| company | TEXT | NOT NULL |
| description | TEXT | NOT NULL |
| location | TEXT | NOT NULL |
| job_type | TEXT | NOT NULL, CHECK IN ('Full-Time','Part-Time','Internship','Contract','Remote') |
| category | TEXT | nullable |
| min_salary | INTEGER | nullable |
| max_salary | INTEGER | nullable |
| experience | TEXT | nullable |
| status | TEXT | NOT NULL, CHECK IN ('open','closed'), DEFAULT 'open' |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP |

### `applications`

| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | PRIMARY KEY, AUTOINCREMENT |
| job_id | INTEGER | NOT NULL, FK → jobs(id) ON DELETE CASCADE |
| candidate_id | INTEGER | NOT NULL, FK → users(id) ON DELETE CASCADE |
| resume_text | TEXT | nullable |
| cover_letter | TEXT | nullable |
| status | TEXT | NOT NULL, CHECK IN ('applied','shortlisted','rejected','hired'), DEFAULT 'applied' |
| applied_at | DATETIME | DEFAULT CURRENT_TIMESTAMP |
|  |  | UNIQUE(job_id, candidate_id) |

## Full DDL

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('admin','recruiter','candidate')) DEFAULT 'candidate',
  company TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE jobs (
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

CREATE TABLE applications (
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
```

This file is generated from, and kept in sync with, `backend/db/init.js` — the single source of truth for the schema.
