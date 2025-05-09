// routes/smartSchedule.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const authenticate = require('../middleware/auth'); // your JWT auth middleware

// Save multiple AI-generated schedule entries
router.post('/', authenticate, async (req, res) => {
  const userId = req.user.id;
  const entries = req.body.entries;

  if (!Array.isArray(entries) || entries.length === 0) {
    return res.status(400).json({ error: 'Invalid or empty schedule entries' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const insertQuery = `
      INSERT INTO schedules (user_id, class_name, building_id, days, time, generated_by_bot)
      VALUES ($1, $2, $3, $4, $5, TRUE)
      RETURNING *
    `;

    const results = [];
    for (const { class_name, building_id, days, time } of entries) {
      const result = await client.query(insertQuery, [
        userId,
        class_name,
        building_id || null,
        days,
        time,
      ]);
      results.push(result.rows[0]);
    }

    await client.query('COMMIT');
    res.status(201).json(results);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Smart schedule insert failed:', err.message);
    res.status(500).json({ error: 'Failed to save smart schedule' });
  } finally {
    client.release();
  }
});

module.exports = router;
