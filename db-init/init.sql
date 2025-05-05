CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS buildings (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    facilities TEXT[],
    geom GEOMETRY(POLYGON, 4326)
);
-- Users
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    is_student BOOLEAN DEFAULT false
);

-- Courses (for students only)
CREATE TABLE IF NOT EXISTS courses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    course_name TEXT NOT NULL,
    building_id INTEGER REFERENCES buildings(id),
    days TEXT[], -- e.g., ['M', 'W', 'F']
    start_time TIME,
    duration_minutes INTEGER
);
