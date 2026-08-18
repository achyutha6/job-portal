const express = require('express');
const router = express.Router();
const db = require('../db/init');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('admin'));

// Dashboard stats
router.get('/stats', (req, res) => {
  const totalUsers = db.prepare('SELECT COUNT(*) c FROM users').get().c;
  const totalRecruiters = db.prepare("SELECT COUNT(*) c FROM users WHERE role='recruiter'").get().c;
  const totalCandidates = db.prepare("SELECT COUNT(*) c FROM users WHERE role='candidate'").get().c;
  const totalJobs = db.prepare('SELECT COUNT(*) c FROM jobs').get().c;
  const openJobs = db.prepare("SELECT COUNT(*) c FROM jobs WHERE status='open'").get().c;
  const totalApplications = db.prepare('SELECT COUNT(*) c FROM applications').get().c;
  const hired = db.prepare("SELECT COUNT(*) c FROM applications WHERE status='hired'").get().c;
  res.json({ totalUsers, totalRecruiters, totalCandidates, totalJobs, openJobs, totalApplications, hired });
});

// List all users
router.get('/users', (req, res) => {
  res.json(db.prepare('SELECT id, name, email, role, company, created_at FROM users ORDER BY created_at DESC').all());
});

// Update a user's role
router.put('/users/:id/role', (req, res) => {
  const { role } = req.body;
  if (!['admin','recruiter','candidate'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);
  res.json({ success: true });
});

// Delete a user
router.delete('/users/:id', (req, res) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
