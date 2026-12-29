const router = require('express').Router;
const { z } = require('zod');
const { HttpError, validate } = require('../middleware');

const title = z.string().trim().min(1).max(120);
const create = z.object({ title });
const update = z.object({ title: title.optional(), done: z.boolean().optional() })
  .refine((b) => b.title !== undefined || b.done !== undefined, 'Send title or done');

module.exports = (db) => {
  const r = router();
  const own = (req) => {
    const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!task) throw new HttpError(404, 'Task not found');
    return task;
  };
  const byId = (id) => db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);

  r.get('/', (req, res) => {
    res.json(db.prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY id DESC').all(req.user.id));
  });
  r.post('/', validate(create), (req, res) => {
    const info = db.prepare('INSERT INTO tasks (user_id,title) VALUES (?,?)').run(req.user.id, req.body.title);
    res.status(201).json(byId(info.lastInsertRowid));
  });
  r.patch('/:id', validate(update), (req, res) => {
    const task = own(req);
    const { title = task.title, done = !!task.done } = req.body;
    db.prepare('UPDATE tasks SET title = ?, done = ? WHERE id = ?').run(title, Number(done), task.id);
    res.json(byId(task.id));
  });
  r.delete('/:id', (req, res) => {
    db.prepare('DELETE FROM tasks WHERE id = ?').run(own(req).id);
    res.status(204).end();
  });
  return r;
};
