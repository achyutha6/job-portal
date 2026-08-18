const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();
const db = require('../db/init');
const { SECRET } = require('../middleware/auth');

// Register
router.post('/register', (req, res) => {
  const { name, email, password, role, company } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email, password are required' });
  }
  const allowedRole = ['recruiter', 'candidate'].includes(role) ? role : 'candidate';
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const hash = bcrypt.hashSync(password, 10);
  const info = db.prepare(
    'INSERT INTO users (name, email, password, role, company) VALUES (?,?,?,?,?)'
  ).run(name, email, hash, allowedRole, company || null);

  const user = { id: info.lastInsertRowid, name, email, role: allowedRole };
  const token = jwt.sign(user, SECRET, { expiresIn: '2d' });
  res.status(201).json({ token, user });
});

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!row || !bcrypt.compareSync(password, row.password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const user = { id: row.id, name: row.name, email: row.email, role: row.role };
  const token = jwt.sign(user, SECRET, { expiresIn: '2d' });
  res.json({ token, user });
});

module.exports = router;
