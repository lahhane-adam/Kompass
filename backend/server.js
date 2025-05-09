const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const axios = require('axios');
const buildingsRouter = require('./routes/buildings');
require('dotenv').config();
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth');
const smartScheduleRoutes = require('./routes/smartschedules');
const chatbotRoutes = require('./chatbot');

const app = express();
const PORT = process.env.PORT || 3000;

// PostgreSQL connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: process.env.PGPORT,
});

app.use(cors());
app.use(cookieParser());
app.use(express.json());

// ✅ Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/schedule', require('./routes/schedule'));
app.use('/api/buildings', buildingsRouter);
app.use('/api/smart-schedule', smartScheduleRoutes);
app.use(chatbotRoutes);

// ✅ Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// ✅ Original footpath endpoint
app.get('/api/footpaths', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT highway, ST_AsGeoJSON(way)::json AS geometry
      FROM planet_osm_line
      WHERE highway IN ('footway', 'service')
      LIMIT 1000
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching footpaths:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ✅ NEW: Search buildings by name
app.get('/api/search', async (req, res) => {
  const q = req.query.q || '';
  try {
    const { rows } = await pool.query(
      `SELECT id, name, ST_AsGeoJSON(geom)::json AS geometry
       FROM buildings
       WHERE name ILIKE $1
       ORDER BY name
       LIMIT 10`,
      [`%${q}%`]
    );
    res.json(rows);
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ✅ NEW: Get building by ID
app.get('/api/buildings/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    const { rows } = await pool.query(
      `SELECT id, name, ST_AsGeoJSON(geom)::json AS geometry
       FROM buildings
       WHERE id = $1`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Get building by ID error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ✅ NEW: Get OSRM route from point A to B
app.get('/api/route', async (req, res) => {
  const { from, to } = req.query;
  if (!from || !to) return res.status(400).json({ error: 'Missing from/to' });

  try {
    const url = `http://host.docker.internal:5000/route/v1/foot/${from};${to}?overview=full&geometries=geojson`;
    const response = await axios.get(url);
    res.json(response.data);
  } catch (err) {
    console.error('Routing error:', err.message);
    res.status(500).json({ error: 'Routing failed' });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
