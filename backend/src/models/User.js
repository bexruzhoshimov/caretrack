const { db } = require('../config/database');

const User = {
  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },

  findById(id) {
    return db.prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?').get(id);
  },

  create({ name, email, password_hash, role }) {
    const stmt = db.prepare(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
    );
    const info = stmt.run(name, email, password_hash, role);
    return User.findById(info.lastInsertRowid);
  },

  list() {
    return db
      .prepare('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC')
      .all();
  },
};

module.exports = User;
