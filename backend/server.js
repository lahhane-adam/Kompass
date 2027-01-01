require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const axios = require('axios');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const OSRM_URL = process.env.OSRM_URL || 'http://localhost:5000';
const COORDINATE = /^-?\d{1,3}(\.\d+)?,-?\d{1,2}(\.\d+)?$/;

app.set('trust proxy', 1); // behind nginx
app.use(helmet());
app.use(express.json({ limit: '20kb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many attempts, try again later' },
});

app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/schedule', require('./routes/schedule'));
app.use('/api/buildings', require('./routes/buildings'));
app.use('/api/smart-schedule', require('./routes/smartschedules'));
app.use(require('./chatbot'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Search buildings by name
app.get('/api/search', async (req, res) => {
  const q = String(req.query.q || '').slice(0, 100);
  try {
    const { rows } = await pool.query(
      `SELECT id, name, ST_AsGeoJSON(geom)::json AS geometry
       FROM buildings WHERE name ILIKE $1 ORDER BY name LIMIT 10`,
      [`%${q}%`]
    );
    res.json(rows);
  } catch (err) {
    console.error('Search error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get a building by ID
app.get('/api/buildings/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) return res.status(400).json({ error: 'Invalid id' });
  try {
    const { rows } = await pool.query(
      'SELECT id, name, ST_AsGeoJSON(geom)::json AS geometry FROM buildings WHERE id = $1',
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Building lookup error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Walking route from A to B, as "lon,lat"
app.get('/api/route', async (req, res) => {
  const from = String(req.query.from || '');
  const to = String(req.query.to || '');
  if (!COORDINATE.test(from) || !COORDINATE.test(to)) {
    return res.status(400).json({ error: 'from and to must be "lon,lat"' });
  }
  try {
    const response = await axios.get(
      `${OSRM_URL}/route/v1/foot/${from};${to}?overview=full&geometries=geojson`,
      { timeout: 5000 }
    );
    res.json(response.data);
  } catch (err) {
    console.error('Routing error:', err.message);
    res.status(502).json({ error: 'Routing failed' });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
