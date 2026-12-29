const bcrypt = require('bcrypt');
const { openDb } = require('../src/db');

if (process.env.NODE_ENV === 'production') throw new Error('Demo seed is disabled in production.');
const db = openDb();
const add = db.prepare('INSERT OR IGNORE INTO users (name,email,password_hash,role) VALUES (?,?,?,?)');
add.run('Admin', 'admin@example.com', bcrypt.hashSync('Admin@12345', 12), 'admin');
add.run('Demo User', 'user@example.com', bcrypt.hashSync('User@12345', 12), 'user');
const { id } = db.prepare('SELECT id FROM users WHERE email = ?').get('user@example.com');
if (!db.prepare('SELECT 1 FROM tasks WHERE user_id = ?').get(id)) {
  db.prepare('INSERT INTO tasks (user_id,title) VALUES (?,?)').run(id, 'Read the project README');
}
console.log('Seed data ready.');
