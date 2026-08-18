# JobPortal — Full-Stack Job Portal Application

A full-stack web application where **recruiters** can post job openings and **candidates** can search, filter, and apply for jobs, with a dedicated **Admin Dashboard** for platform oversight. Built with role-based access control (RBAC) across three roles: Admin, Recruiter, and Candidate.

## Features

- **User Authentication** — JWT-based registration & login, passwords hashed with bcrypt.
- **Role-Based Access Control** — Admin / Recruiter / Candidate roles, enforced on both API and UI.
- **Job Posting** — Recruiters create, edit, close/reopen, and delete job listings.
- **Job Search & Filters** — Public search by keyword, location, job type, and minimum salary.
- **Application Management** — Candidates apply, track status, and withdraw applications; recruiters review applicants and update status (applied → shortlisted → rejected/hired).
- **Admin Dashboard** — Platform-wide stats (users, jobs, applications) and user role/account management.

## Tech Stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | Vanilla JavaScript (SPA, no build step), HTML5, CSS3 |
| Backend   | Node.js, Express.js |
| Database  | SQLite (via `better-sqlite3`) |
| Auth      | JSON Web Tokens (JWT) + bcrypt password hashing |

A lightweight, buildless frontend was chosen deliberately so the whole project runs with a single `npm install && npm start` — no bundler/config required.

## Project Structure

```
job-portal/
├── backend/
│   ├── db/
│   │   └── init.js          # Schema creation + seed admin account
│   ├── middleware/
│   │   └── auth.js          # JWT authentication & role authorization
│   ├── routes/
│   │   ├── auth.js          # Register / login
│   │   ├── jobs.js          # Job CRUD, search & filters
│   │   ├── applications.js  # Apply, withdraw, review, status updates
│   │   └── admin.js         # Dashboard stats, user management
│   ├── server.js            # Express app entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── css/style.css
│   └── js/
│       ├── api.js           # Fetch wrapper for backend API
│       ├── state.js         # Client-side auth state & router
│       ├── views.js         # All page templates/components
│       └── app.js           # Route dispatcher
├── docs/
│   └── database-schema.md
└── README.md
```

## Getting Started

### Prerequisites
- Node.js v18+

### Installation & Run

```bash
git clone <your-repo-url>
cd job-portal/backend
npm install
cp .env.example .env    # optional: customize PORT / JWT_SECRET
npm start
```

The server starts on **http://localhost:5000** and serves both the API (`/api/*`) and the frontend (static files) — open that URL in your browser, no separate frontend server needed.

### Default Admin Account
A default admin is seeded automatically on first run:
- **Email:** `admin@jobportal.com`
- **Password:** `Admin@123`

> Change this password (or the seed logic in `backend/db/init.js`) before any real deployment.

## User Roles

| Role | Capabilities |
|------|--------------|
| **Candidate** | Register/login, search & filter jobs, apply with resume summary + cover letter, track & withdraw applications |
| **Recruiter** | Register/login, post/edit/close/delete job listings, view & manage applicants, update application status |
| **Admin** | All recruiter capabilities across every job, view platform-wide statistics, manage user roles & accounts |

## API Overview

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register as candidate or recruiter |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET  | `/api/jobs` | Public | Search/filter jobs (`q`, `location`, `job_type`, `min_salary`) |
| GET  | `/api/jobs/:id` | Public | Job details |
| POST | `/api/jobs` | Recruiter/Admin | Create job |
| PUT  | `/api/jobs/:id` | Recruiter (own)/Admin | Update job |
| DELETE | `/api/jobs/:id` | Recruiter (own)/Admin | Delete job |
| GET  | `/api/jobs/mine/list` | Recruiter/Admin | List own (or all, for admin) jobs |
| POST | `/api/applications` | Candidate | Apply to a job |
| GET  | `/api/applications/mine` | Candidate | List own applications |
| DELETE | `/api/applications/:id` | Candidate | Withdraw application |
| GET  | `/api/applications/job/:jobId` | Recruiter (own)/Admin | View applicants for a job |
| PUT  | `/api/applications/:id/status` | Recruiter (own)/Admin | Update applicant status |
| GET  | `/api/admin/stats` | Admin | Platform statistics |
| GET  | `/api/admin/users` | Admin | List all users |
| PUT  | `/api/admin/users/:id/role` | Admin | Change a user's role |
| DELETE | `/api/admin/users/:id` | Admin | Delete a user |

All protected routes require an `Authorization: Bearer <token>` header, obtained from `/api/auth/login` or `/api/auth/register`.

## Database Schema

See [`docs/database-schema.md`](docs/database-schema.md) for the full entity-relationship description and SQL DDL. Summary: three tables — `users`, `jobs`, `applications` — connected by foreign keys, with `applications` uniquely constrained on `(job_id, candidate_id)` so a candidate can't double-apply.

## Security Notes

- Passwords are hashed with bcrypt before storage.
- JWT tokens expire after 2 days.
- All write endpoints validate the caller's role server-side (not just hidden in the UI) — RBAC cannot be bypassed by calling the API directly.
- Recruiters can only manage jobs/applications they own; Admins can manage everything.

## Future Improvements

- File upload for actual resume PDFs (currently a text summary field)
- Email notifications on application status change
- Pagination for large job/application lists
- Migrate to PostgreSQL for production-scale deployment

## License

MIT
