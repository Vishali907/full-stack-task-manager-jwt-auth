const jwt = require('jsonwebtoken');

class HttpError extends Error {
  constructor(status, message, details) { super(message); this.status = status; this.details = details; }
}

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return next(new HttpError(400, 'Validation failed', details));
  }
  req.body = result.data;
  next();
};

const authenticate = (db) => (req, res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) throw new HttpError(401, 'Please log in');
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(401, 'Session expired or invalid. Log in again');
  }
  req.user = db.prepare('SELECT id,name,email,role FROM users WHERE id = ?').get(payload.sub);
  if (!req.user) throw new HttpError(401, 'Account no longer exists');
  next();
};

const requireRole = (role) => (req, res, next) =>
  next(req.user.role === role ? undefined : new HttpError(403, 'You do not have access'));

const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong' : err.message, details: err.details });
};

module.exports = { HttpError, validate, authenticate, requireRole, errorHandler };
