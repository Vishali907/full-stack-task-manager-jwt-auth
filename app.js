const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { HttpError, authenticate, requireRole, errorHandler } = require('./middleware');

module.exports = function createApp(db) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');
  const app = express();
  app.use(helmet(), cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }), express.json({ limit: '10kb' }));
  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.use('/api/auth', require('./routes/auth')(db));
  app.use('/api/tasks', authenticate(db), require('./routes/tasks')(db));
  app.get('/api/admin/users', authenticate(db), requireRole('admin'), (req, res) => {
    res.json(db.prepare('SELECT id,name,email,role,created_at FROM users ORDER BY id').all());
  });
  app.use((req, res, next) => next(new HttpError(404, 'Route not found')));
  app.use(errorHandler);
  return app;
};
