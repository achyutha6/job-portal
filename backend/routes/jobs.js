const express = require('express');
const router = express.Router();
const db = require('../db/init');
const { authenticate, authorize } = require('../middleware/auth');

// Public: search & filter jobs
router.get('/', (req, res) => {
  const { q, location, job_type, category, min_salary, status } = req.query;
  let sql = 'SELECT jobs.*, users.name as recruiter_name FROM jobs JOIN users ON jobs.recruiter_id = users.id WHERE 1=1';
  const params = [];

  if (q) {
    sql += ' AND (jobs.title LIKE ? OR jobs.description LIKE ? OR jobs.company LIKE ?)';
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (location) { sql += ' AND jobs.location LIKE ?'; params.push(`%${location}%`); }
  if (job_type) { sql += ' AND jobs.job_type = ?'; params.push(job_type); }
  if (category) { sql += ' AND jobs.category = ?'; params.push(category); }
  if (min_salary) { sql += ' AND jobs.max_salary >= ?'; params.push(Number(min_salary)); }
  sql += status ? ' AND jobs.status = ?' : " AND jobs.status = 'open'";
  if (status) params.push(status);

  sql += ' ORDER BY jobs.created_at DESC';
  res.json(db.prepare(sql).all(...params));
});

// Public: single job
router.get('/:id', (req, res) => {
  const job = db.prepare(
    'SELECT jobs.*, users.name as recruiter_name FROM jobs JOIN users ON jobs.recruiter_id = users.id WHERE jobs.id = ?'
  ).get(req.params.id);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  res.json(job);
});

// Recruiter/Admin: create job
router.post('/', authenticate, authorize('recruiter', 'admin'), (req, res) => {
  const { title, company, description, location, job_type, category, min_salary, max_salary, experience } = req.body;
  if (!title || !company || !description || !location || !job_type) {
    return res.status(400).json({ error: 'Missing required job fields' });
  }
  const info = db.prepare(`INSERT INTO jobs
    (recruiter_id, title, company, description, location, job_type, category, min_salary, max_salary, experience)
    VALUES (?,?,?,?,?,?,?,?,?,?)`
  ).run(req.user.id, title, company, description, location, job_type, category || null, min_salary || null, max_salary || null, experience || null);
  res.status(201).json({ id: info.lastInsertRowid });
});

// Recruiter (own jobs) / Admin: update job
router.put('/:id', authenticate, authorize('recruiter', 'admin'), (req, res) => {
  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(req.params.id);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  if (req.user.role !== 'admin' && job.recruiter_id !== req.user.id) {
    return res.status(403).json({ error: 'Not your job posting' });
  }
  const fields = ['title','company','description','location','job_type','category','min_salary','max_salary','experience','status'];
  const updates = [];
  const params = [];
  fields.forEach(f => {
    if (req.body[f] !== undefined) { updates.push(`${f} = ?`); params.push(req.body[f]); }
  });
  if (!updates.length) return res.status(400).json({ error: 'No fields to update' });
  params.push(req.params.id);
  db.prepare(`UPDATE jobs SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  res.json({ success: true });
});

// Recruiter (own jobs) / Admin: delete job
router.delete('/:id', authenticate, authorize('recruiter', 'admin'), (req, res) => {
  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(req.params.id);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  if (req.user.role !== 'admin' && job.recruiter_id !== req.user.id) {
    return res.status(403).json({ error: 'Not your job posting' });
  }
  db.prepare('DELETE FROM jobs WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Recruiter: list own posted jobs
router.get('/mine/list', authenticate, authorize('recruiter', 'admin'), (req, res) => {
  const rows = req.user.role === 'admin'
    ? db.prepare('SELECT * FROM jobs ORDER BY created_at DESC').all()
    : db.prepare('SELECT * FROM jobs WHERE recruiter_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json(rows);
});

module.exports = router;
