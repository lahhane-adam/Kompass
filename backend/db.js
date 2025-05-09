const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  host: process.env.PGHOST || 'db',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'Il0vep0t4t0es',
  database: process.env.PGDATABASE || 'osm',
  port: process.env.PGPORT || 5432,
});

module.exports = pool;
