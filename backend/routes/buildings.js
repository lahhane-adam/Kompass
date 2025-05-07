const express = require('express');
const router = express.Router();
const pool = require('../db');
const wkx = require('wkx');

router.get('/', async (req, res) => {
  const query = (req.query.q || '').trim();

  if (query.length > 100) {
    return res.status(400).json({ error: 'Query too long' });
  }

  const sql = `
    SELECT id, name, ST_AsBinary(ST_Transform(geom, 4326)) AS geom
  FROM buildings
  WHERE TRIM(LOWER(name)) LIKE LOWER($1)
  LIMIT 20
  `;

  // Add variations: space before digit, whole word
  const values = [`%${query}%`];

  try {
    const result = await pool.query(sql, values);
    const buildings = result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      geom: wkx.Geometry.parse(row.geom).toGeoJSON()
    }));
    res.json(buildings);
  } catch (err) {
    console.error('Database query failed:', err.message);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
