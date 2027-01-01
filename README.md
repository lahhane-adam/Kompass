# Kompass: Al Akhawayn University campus navigation

A web-based pedestrian navigation system for the AUI campus, with building search, walking routes and a class schedule assistant.

## Tech stack

- **Frontend:** React, Leaflet, nginx
- **Backend:** Node.js, Express
- **Data:** PostgreSQL/PostGIS, OSRM, OpenStreetMap
- **Infrastructure:** Docker Compose

## Run it

Requires Docker Desktop.

1. Clone the repository: `git clone https://github.com/lahhane-adam/Kompass.git`
2. Copy `.env.example` to `.env` and set your own values. `API_KEY` is a Gemini key and is optional.
3. Run `docker compose up -d --build`
4. Open http://localhost

The first start creates the database and builds the walking routes.

## Security

- Secrets are loaded from environment variables and never committed
- Passwords are hashed with bcrypt
- JWT authentication on schedule and chatbot endpoints
- Parameterized SQL queries and input validation
- Rate limiting on authentication and chatbot endpoints
- Database, backend and routing engine are not exposed to the network
- Chatbot conversations are isolated per user

**Known limitation:** the login token is stored in `localStorage`. Moving it to an HttpOnly cookie is a planned improvement.
