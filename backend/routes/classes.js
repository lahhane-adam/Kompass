const express = require('express');
const router = express.Router();
const pool = require('../db');
const authenticateToken = require('../middleware/authenticate'); // middleware to verify JWT

// GET user's classes
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT uc.*, b.name AS building_name
       FROM user_classes uc
       LEFT JOIN buildings b ON uc.building_id = b.id
       WHERE uc.user_id = $1`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching classes:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST new class
router.post('/', authenticateToken, async (req, res) => {
  const { class_name, building_id, frequency, start_time, end_time, day_custom } = req.body;
  if (!class_name || !building_id || !frequency || !start_time || !end_time) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO user_classes
        (user_id, class_name, building_id, frequency, start_time, end_time, day_custom)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [req.user.id, class_name, building_id, frequency, start_time, end_time, day_custom]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error adding class:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
