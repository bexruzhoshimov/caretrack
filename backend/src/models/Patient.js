const { db } = require('../config/database');

const Patient = {
  findById(id) {
    return db.prepare('SELECT * FROM patients WHERE id = ?').get(id);
  },

  /**
   * Full patient profile: patient + assigned doctor + illnesses array.
   */
  findFullProfile(id) {
    const patient = db
      .prepare(`
        SELECT p.*,
               d.id          AS doctor_id_full,
               d.first_name  AS doctor_first_name,
               d.last_name   AS doctor_last_name,
               d.specialization AS doctor_specialization,
               d.department  AS doctor_department,
               d.phone       AS doctor_phone,
               d.email       AS doctor_email
        FROM patients p
        LEFT JOIN doctors d ON p.doctor_id = d.id
        WHERE p.id = ?
      `)
      .get(id);

    if (!patient) return null;

    const illnesses = db
      .prepare('SELECT * FROM illnesses WHERE patient_id = ? ORDER BY diagnosis_date DESC')
      .all(id);

    const doctor = patient.doctor_id_full
      ? {
          id: patient.doctor_id_full,
          first_name: patient.doctor_first_name,
          last_name: patient.doctor_last_name,
          specialization: patient.doctor_specialization,
          department: patient.doctor_department,
          phone: patient.doctor_phone,
          email: patient.doctor_email,
        }
      : null;

    return {
      id: patient.id,
      first_name: patient.first_name,
      last_name: patient.last_name,
      date_of_birth: patient.date_of_birth,
      gender: patient.gender,
      phone: patient.phone,
      email: patient.email,
      address: patient.address,
      doctor_id: patient.doctor_id,
      created_at: patient.created_at,
      doctor,
      illnesses,
    };
  },

  list({ search, doctorId } = {}) {
    let sql = `
      SELECT p.*,
             d.first_name AS doctor_first_name,
             d.last_name  AS doctor_last_name,
             d.specialization AS doctor_specialization
      FROM patients p
      LEFT JOIN doctors d ON p.doctor_id = d.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ' AND (LOWER(p.first_name) LIKE ? OR LOWER(p.last_name) LIKE ? OR LOWER(p.email) LIKE ?)';
      const term = `%${search.toLowerCase()}%`;
      params.push(term, term, term);
    }

    if (doctorId) {
      sql += ' AND p.doctor_id = ?';
      params.push(doctorId);
    }

    sql += ' ORDER BY p.last_name, p.first_name';

    return db.prepare(sql).all(...params);
  },

  create(data) {
    const stmt = db.prepare(`
      INSERT INTO patients (first_name, last_name, date_of_birth, gender, phone, email, address, doctor_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(
      data.first_name,
      data.last_name,
      data.date_of_birth,
      data.gender,
      data.phone || null,
      data.email || null,
      data.address || null,
      data.doctor_id || null
    );
    return Patient.findById(info.lastInsertRowid);
  },

  update(id, data) {
    const existing = Patient.findById(id);
    if (!existing) return null;

    const merged = { ...existing, ...data };
    const stmt = db.prepare(`
      UPDATE patients
      SET first_name = ?, last_name = ?, date_of_birth = ?, gender = ?,
          phone = ?, email = ?, address = ?, doctor_id = ?
      WHERE id = ?
    `);
    stmt.run(
      merged.first_name,
      merged.last_name,
      merged.date_of_birth,
      merged.gender,
      merged.phone || null,
      merged.email || null,
      merged.address || null,
      merged.doctor_id || null,
      id
    );
    return Patient.findById(id);
  },

  remove(id) {
    const info = db.prepare('DELETE FROM patients WHERE id = ?').run(id);
    return info.changes > 0;
  },

  countAll() {
    return db.prepare('SELECT COUNT(*) AS c FROM patients').get().c;
  },

  recent(limit = 5) {
    return db
      .prepare(`
        SELECT p.*,
               d.first_name AS doctor_first_name,
               d.last_name  AS doctor_last_name
        FROM patients p
        LEFT JOIN doctors d ON p.doctor_id = d.id
        ORDER BY p.created_at DESC
        LIMIT ?
      `)
      .all(limit);
  },
};

module.exports = Patient;
