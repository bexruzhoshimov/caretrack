const { db } = require('../config/database');

const Doctor = {
  findById(id) {
    return db.prepare('SELECT * FROM doctors WHERE id = ?').get(id);
  },

  findByEmail(email) {
    return db.prepare('SELECT * FROM doctors WHERE email = ?').get(email);
  },

  /**
   * List doctors with optional search and department filter.
   * search matches first_name, last_name or department (case-insensitive).
   */
  list({ search, department } = {}) {
    let sql = 'SELECT * FROM doctors WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (LOWER(first_name) LIKE ? OR LOWER(last_name) LIKE ? OR LOWER(department) LIKE ? OR LOWER(specialization) LIKE ?)';
      const term = `%${search.toLowerCase()}%`;
      params.push(term, term, term, term);
    }

    if (department) {
      sql += ' AND LOWER(department) = ?';
      params.push(department.toLowerCase());
    }

    sql += ' ORDER BY last_name, first_name';

    return db.prepare(sql).all(...params);
  },

  create(data) {
    const stmt = db.prepare(`
      INSERT INTO doctors (first_name, last_name, specialization, department, phone, email)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(
      data.first_name,
      data.last_name,
      data.specialization,
      data.department,
      data.phone || null,
      data.email || null
    );
    return Doctor.findById(info.lastInsertRowid);
  },

  update(id, data) {
    const existing = Doctor.findById(id);
    if (!existing) return null;

    const merged = { ...existing, ...data };
    const stmt = db.prepare(`
      UPDATE doctors
      SET first_name = ?, last_name = ?, specialization = ?, department = ?, phone = ?, email = ?
      WHERE id = ?
    `);
    stmt.run(
      merged.first_name,
      merged.last_name,
      merged.specialization,
      merged.department,
      merged.phone || null,
      merged.email || null,
      id
    );
    return Doctor.findById(id);
  },

  remove(id) {
    const info = db.prepare('DELETE FROM doctors WHERE id = ?').run(id);
    return info.changes > 0;
  },

  countAll() {
    return db.prepare('SELECT COUNT(*) AS c FROM doctors').get().c;
  },

  /**
   * Returns patient count grouped by doctor (for analytics).
   */
  patientCountByDoctor(id) {
    return db.prepare('SELECT COUNT(*) AS c FROM patients WHERE doctor_id = ?').get(id).c;
  },
};

module.exports = Doctor;
