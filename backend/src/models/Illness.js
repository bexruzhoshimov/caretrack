const { db } = require('../config/database');

const Illness = {
  findById(id) {
    return db
      .prepare(`
        SELECT i.*,
               p.first_name AS patient_first_name,
               p.last_name  AS patient_last_name
        FROM illnesses i
        LEFT JOIN patients p ON i.patient_id = p.id
        WHERE i.id = ?
      `)
      .get(id);
  },

  list({ search, severity, patientId } = {}) {
    let sql = `
      SELECT i.*,
             p.first_name AS patient_first_name,
             p.last_name  AS patient_last_name
      FROM illnesses i
      LEFT JOIN patients p ON i.patient_id = p.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ' AND (LOWER(i.icd_code) LIKE ? OR LOWER(i.description) LIKE ?)';
      const term = `%${search.toLowerCase()}%`;
      params.push(term, term);
    }

    if (severity) {
      sql += ' AND i.severity = ?';
      params.push(severity);
    }

    if (patientId) {
      sql += ' AND i.patient_id = ?';
      params.push(patientId);
    }

    sql += ' ORDER BY i.diagnosis_date DESC';

    return db.prepare(sql).all(...params);
  },

  create(data) {
    const stmt = db.prepare(`
      INSERT INTO illnesses (icd_code, description, severity, diagnosis_date, patient_id)
      VALUES (?, ?, ?, ?, ?)
    `);
    const info = stmt.run(
      data.icd_code,
      data.description,
      data.severity,
      data.diagnosis_date,
      data.patient_id
    );
    return Illness.findById(info.lastInsertRowid);
  },

  update(id, data) {
    const existing = db.prepare('SELECT * FROM illnesses WHERE id = ?').get(id);
    if (!existing) return null;

    const merged = { ...existing, ...data };
    const stmt = db.prepare(`
      UPDATE illnesses
      SET icd_code = ?, description = ?, severity = ?, diagnosis_date = ?, patient_id = ?
      WHERE id = ?
    `);
    stmt.run(
      merged.icd_code,
      merged.description,
      merged.severity,
      merged.diagnosis_date,
      merged.patient_id,
      id
    );
    return Illness.findById(id);
  },

  remove(id) {
    const info = db.prepare('DELETE FROM illnesses WHERE id = ?').run(id);
    return info.changes > 0;
  },

  countAll() {
    return db.prepare('SELECT COUNT(*) AS c FROM illnesses').get().c;
  },

  countBySeverity() {
    const rows = db
      .prepare('SELECT severity, COUNT(*) AS count FROM illnesses GROUP BY severity')
      .all();
    const out = { Mild: 0, Moderate: 0, Severe: 0, Critical: 0 };
    rows.forEach((r) => {
      out[r.severity] = r.count;
    });
    return out;
  },
};

module.exports = Illness;
