const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

function migrate(db) {
  db.exec('CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY)');
  const dir = path.join(__dirname, '../migrations');
  for (const name of fs.readdirSync(dir).sort()) {
    if (db.prepare('SELECT 1 FROM migrations WHERE name = ?').get(name)) continue;
    db.transaction(() => {
      db.exec(fs.readFileSync(path.join(dir, name), 'utf8'));
      db.prepare('INSERT INTO migrations VALUES (?)').run(name);
    })();
  }
}

function openDb(file = process.env.DB_PATH || './taskdesk.db') {
  const db = new Database(file);
  db.pragma('foreign_keys = ON');
  migrate(db);
  return db;
}

module.exports = { openDb };
