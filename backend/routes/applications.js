const express = require('express');
const router = express.Router();
const db = require('../db/init');
const { authenticate, authorize } = require('../middleware/auth');

// Candidate: apply to a job
router.post('/', authenticate, authorize('candidate'), (req, res) => {
  const { job_id, resume_text, cover_letter } = req.body;
  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(job_id);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  if (job.status !== 'open') return res.status(400).json({ error: 'Job is closed for applications' });

  try {
    const info = db.prepare(
      'INSERT INTO applications (job_id, candidate_id, resume_text, cover_letter) VALUES (?,?,?,?)'
    ).run(job_id, req.user.id, resume_text || null, cover_letter || null);
    res.status(201).json({ id: info.lastInsertRowid });
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'You already applied to this job' });
    res.status(500).json({ error: 'Failed to apply' });
  }
});

// Candidate: view my applications
router.get('/mine', authenticate, authorize('candidate'), (req, res) => {
  const rows = db.prepare(`
    SELECT applications.*, jobs.title, jobs.company, jobs.location, jobs.job_type
    FROM applications JOIN jobs ON applications.job_id = jobs.id
    WHERE candidate_id = ? ORDER BY applied_at DESC
  `).all(req.user.id);
  res.json(rows);
});

// Candidate: withdraw application
router.delete('/:id', authenticate, authorize('candidate'), (req, res) => {
  const app = db.prepare('SELECT * FROM applications WHERE id = ?').get(req.params.id);
  if (!app || app.candidate_id !== req.user.id) return res.status(404).json({ error: 'Application not found' });
  db.prepare('DELETE FROM applications WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Recruiter/Admin: view applications for a job
router.get('/job/:jobId', authenticate, authorize('recruiter', 'admin'), (req, res) => {
  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(req.params.jobId);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  if (req.user.role !== 'admin' && job.recruiter_id !== req.user.id) {
    return res.status(403).json({ error: 'Not your job posting' });
  }
  const rows = db.prepare(`
    SELECT applications.*, users.name as candidate_name, users.email as candidate_email
    FROM applications JOIN users ON applications.candidate_id = users.id
    WHERE job_id = ? ORDER BY applied_at DESC
  `).all(req.params.jobId);
  res.json(rows);
});

// Recruiter/Admin: update application status
router.put('/:id/status', authenticate, authorize('recruiter', 'admin'), (req, res) => {
  const { status } = req.body;
  if (!['applied','shortlisted','rejected','hired'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const app = db.prepare('SELECT * FROM applications WHERE id = ?').get(req.params.id);
  if (!app) return res.status(404).json({ error: 'Application not found' });
  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(app.job_id);
  if (req.user.role !== 'admin' && job.recruiter_id !== req.user.id) {
    return res.status(403).json({ error: 'Not your job posting' });
  }
  db.prepare('UPDATE applications SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ success: true });
});

module.exports = router;
