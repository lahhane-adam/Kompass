require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const PGStore = require('connect-pg-simple')(session);
const { Pool } = require('pg');
const axios = require('axios');

const app = express();
const port = process.env.BACKEND_PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Session store
const sessionStore = new PGStore({
  pool: pool,
  tableName: 'user_sessions',
  createTableIfMissing: true,
});

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000,
    },
    name: 'campusnav.sid',
    rolling: true,
    unset: 'destroy',
  })
);

// Routes
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/buildings', async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        id, 
        name, 
        ST_AsGeoJSON(geom) as geometry,
        facilities
      FROM buildings
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.get('/api/route', async (req, res) => {
  const { startLon, startLat, endLon, endLat } = req.query;

  try {
    const response = await axios.get(
      `http://osrm:5000/route/v1/foot/${startLon},${startLat};${endLon},${endLat}?overview=full`
    );
    
    res.json({
      duration: response.data.routes[0].duration,
      distance: response.data.routes[0].distance,
      geometry: response.data.routes[0].geometry,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Routing failed' });
  }
});

app.get('/api/test', async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM buildings');
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Database error' });
  }
});

app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});