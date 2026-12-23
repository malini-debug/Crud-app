const express = require('express');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync(path.join(__dirname, 'tasks.db'));
db.exec(require('fs').readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function validate(body) {
  const { title, priority, done } = body || {};
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 100)
    return { error: 'Title must be 1 to 100 characters' };
  if (!['low', 'medium', 'high'].includes(priority))
    return { error: 'Priority must be low, medium or high' };
  if (done !== undefined && typeof done !== 'boolean')
    return { error: 'Done must be true or false' };
  return { values: [title.trim(), priority, done ? 1 : 0] };
}

const getTask = id => db.prepare('SELECT * FROM tasks WHERE id = ?').get(Number(id));
const notFound = res => res.status(404).json({ error: 'Task not found' });

app.get('/api/tasks', (req, res) =>
  res.json(db.prepare('SELECT * FROM tasks ORDER BY id DESC').all()));

app.post('/api/tasks', (req, res) => {
  const { values, error } = validate(req.body);
  if (error) return res.status(400).json({ error });
  const r = db.prepare('INSERT INTO tasks (title, priority, done) VALUES (?, ?, ?)').run(...values);
  res.status(201).json(getTask(r.lastInsertRowid));
});

app.put('/api/tasks/:id', (req, res) => {
  if (!getTask(req.params.id)) return notFound(res);
  const { values, error } = validate(req.body);
  if (error) return res.status(400).json({ error });
  db.prepare('UPDATE tasks SET title = ?, priority = ?, done = ? WHERE id = ?')
    .run(...values, Number(req.params.id));
  res.json(getTask(req.params.id));
});

app.delete('/api/tasks/:id', (req, res) => {
  const r = db.prepare('DELETE FROM tasks WHERE id = ?').run(Number(req.params.id));
  return r.changes ? res.status(204).end() : notFound(res);
});

app.listen(3000, () => console.log('Open http://localhost:3000'));
