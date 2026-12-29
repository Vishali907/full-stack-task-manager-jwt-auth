const router = require('express').Router;
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');
const { HttpError, validate, authenticate } = require('../middleware');

const email = z.string().trim().toLowerCase().email();
const signup = z.object({
  name: z.string().trim().min(2).max(60),
  email,
  password: z.string().min(8).max(72),
});
const login = z.object({ email, password: z.string().min(1).max(72) });

const session = ({ id, name, email, role }) => ({
  token: jwt.sign({ sub: String(id) }, process.env.JWT_SECRET, { expiresIn: '1h' }),
  user: { id, name, email, role },
});

module.exports = (db) => {
  const r = router();
  const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50 });
  const find = db.prepare('SELECT * FROM users WHERE email = ?');

  r.post('/signup', limit, validate(signup), async (req, res) => {
    const { name, email, password } = req.body;
    const hash = await bcrypt.hash(password, 12);
    if (find.get(email)) throw new HttpError(409, 'Email is already registered');
    db.prepare('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)').run(name, email, hash);
    res.status(201).json(session(find.get(email)));
  });

  r.post('/login', limit, validate(login), async (req, res) => {
    const user = find.get(req.body.email);
    if (!user || !(await bcrypt.compare(req.body.password, user.password_hash))) {
      throw new HttpError(401, 'Wrong email or password');
    }
    res.json(session(user));
  });

  r.get('/me', authenticate(db), (req, res) => res.json({ user: req.user }));
  return r;
};
