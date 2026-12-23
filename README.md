# Study tasks: CRUD app
Frontend (HTML/JS), API (Express), database (SQLite).

## Run (Node.js 24 or newer)
    npm install
    npm start
Open http://localhost:3000. Data is saved in tasks.db and survives a restart.

## Schema
See schema.sql: id, title (1-100 characters), priority (low/medium/high), done (0/1).

## API
GET, POST /api/tasks and PUT, DELETE /api/tasks/:id
