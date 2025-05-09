const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwt = require('jsonwebtoken');
const { spawn } = require('child_process');

// ✅ Auth middleware
function authenticate(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing token' });

  const token = auth.split(' ')[1];
  try {
    const user = jwt.verify(token, process.env.JWT_SECRET);
    req.user = user;
    next();
  } catch {
    res.status(403).json({ error: 'Invalid token' });
  }
}

// ✅ Chatbot route: POST /api/schedule/ask
router.post('/ask', authenticate, async (req, res) => {
  const { prompt } = req.body;
 

  let response = '';
  python.stdout.on('data', (data) => {
    response += data.toString();
  });

  python.stderr.on('data', (data) => {
    console.error(`stderr: ${data}`);
  });

  python.on('close', (code) => {
    if (code !== 0) {
      return res.status(500).json({ error: 'AI generation failed' });
    }
    res.json({ reply: response.trim() });
  });
});

// ✅ Get user's schedule
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.id, s.class_name, s.days, s.time, b.name AS building_name
       FROM schedules s
       LEFT JOIN buildings b ON s.building_id = b.id
       WHERE s.user_id = $1 ORDER BY s.time`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching schedule:', err.message);
    res.status(500).json({ error: 'Failed to load schedule' });
  }
});

// ✅ Add new class
router.post('/', authenticate, async (req, res) => {
  const { class_name, building_id, days, time } = req.body;

  if (!class_name || !days || !time)
    return res.status(400).json({ error: 'Missing required fields' });

  try {
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM schedules WHERE user_id = $1',
      [req.user.id]
    );
    if (+countResult.rows[0].count >= 7)
      return res.status(400).json({ error: 'Max 7 classes allowed' });

    const insertResult = await pool.query(
      `INSERT INTO schedules (user_id, class_name, building_id, days, time)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, class_name, building_id, days, time]
    );

    res.status(201).json(insertResult.rows[0]);
  } catch (err) {
    console.error('Error saving schedule:', err.message);
    res.status(500).json({ error: 'Could not save class' });
  }
});

module.exports = router;
