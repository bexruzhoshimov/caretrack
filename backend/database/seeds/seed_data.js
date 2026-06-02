const bcrypt = require('bcryptjs');

/**
 * Inserts seed data into a fresh database. Called from config/database.js
 * only when the users table is empty.
 *
 * @param {import('better-sqlite3').Database} db
 */
module.exports = function seed(db) {
  const insertUser = db.prepare(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  );

  const users = [
    { name: 'Administrator', email: 'admin@caretrack.com', password: 'admin123', role: 'admin' },
    { name: 'Dr. Madina Yusupova', email: 'clinician@caretrack.com', password: 'clinic123', role: 'clinician' },
    { name: 'Jasur Qabulxona', email: 'reception@caretrack.com', password: 'recept123', role: 'receptionist' },
  ];

  const userTx = db.transaction((rows) => {
    rows.forEach((u) => {
      const hash = bcrypt.hashSync(u.password, 10);
      insertUser.run(u.name, u.email, hash, u.role);
    });
  });
  userTx(users);

  const insertDoctor = db.prepare(`
    INSERT INTO doctors (first_name, last_name, specialization, department, phone, email)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const doctors = [
    {
      first_name: 'Aziz',
      last_name: 'Karimov',
      specialization: 'Kardiologiya',
      department: 'Kardiologiya',
      phone: '+998 90 111 22 33',
      email: 'a.karimov@caretrack.com',
    },
    {
      first_name: 'Madina',
      last_name: 'Yusupova',
      specialization: 'Nevrologiya',
      department: 'Nevrologiya',
      phone: '+998 90 222 33 44',
      email: 'm.yusupova@caretrack.com',
    },
    {
      first_name: 'Bobur',
      last_name: 'Saidov',
      specialization: 'Dermatologiya',
      department: 'Dermatologiya',
      phone: '+998 90 333 44 55',
      email: 'b.saidov@caretrack.com',
    },
    {
      first_name: 'Nilufar',
      last_name: 'Tursunova',
      specialization: 'Ortopediya',
      department: 'Ortopediya',
      phone: '+998 90 444 55 66',
      email: 'n.tursunova@caretrack.com',
    },
  ];

  const doctorTx = db.transaction((rows) => rows.forEach((d) => insertDoctor.run(
    d.first_name, d.last_name, d.specialization, d.department, d.phone, d.email
  )));
  doctorTx(doctors);

  const insertPatient = db.prepare(`
    INSERT INTO patients (first_name, last_name, date_of_birth, gender, phone, email, address, doctor_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const patients = [
    {
      first_name: 'Alisher', last_name: 'Toshmatov', date_of_birth: '1985-03-12', gender: 'Male',
      phone: '+998 90 100 10 01', email: 'alisher.t@example.com',
      address: 'Mirzo Ulugbek, Tashkent', doctor_id: 1,
    },
    {
      first_name: 'Dilnoza', last_name: 'Rahimova', date_of_birth: '1992-07-25', gender: 'Female',
      phone: '+998 90 100 10 02', email: 'dilnoza.r@example.com',
      address: 'Yunusobod, Tashkent', doctor_id: 2,
    },
    {
      first_name: 'Sherzod', last_name: 'Abdullaev', date_of_birth: '1978-11-04', gender: 'Male',
      phone: '+998 90 100 10 03', email: 'sherzod.a@example.com',
      address: 'Chilonzor, Tashkent', doctor_id: 1,
    },
    {
      first_name: 'Malika', last_name: 'Karimova', date_of_birth: '2001-01-18', gender: 'Female',
      phone: '+998 90 100 10 04', email: 'malika.k@example.com',
      address: 'Sergeli, Tashkent', doctor_id: 3,
    },
    {
      first_name: 'Jasur', last_name: 'Nazarov', date_of_birth: '1965-09-30', gender: 'Male',
      phone: '+998 90 100 10 05', email: 'jasur.n@example.com',
      address: 'Shayxontohur, Tashkent', doctor_id: 4,
    },
    {
      first_name: 'Zarina', last_name: 'Ergasheva', date_of_birth: '1988-05-22', gender: 'Female',
      phone: '+998 90 100 10 06', email: 'zarina.e@example.com',
      address: 'Mirobod, Tashkent', doctor_id: 2,
    },
  ];

  const patientTx = db.transaction((rows) => rows.forEach((p) => insertPatient.run(
    p.first_name, p.last_name, p.date_of_birth, p.gender,
    p.phone, p.email, p.address, p.doctor_id
  )));
  patientTx(patients);

  const insertIllness = db.prepare(`
    INSERT INTO illnesses (icd_code, description, severity, diagnosis_date, patient_id)
    VALUES (?, ?, ?, ?, ?)
  `);

  const illnesses = [
    { icd_code: 'I10',    description: "Birlamchi gipertenziya (yuqori qon bosimi)",    severity: 'Moderate', diagnosis_date: '2025-02-14', patient_id: 1 },
    { icd_code: 'I25.10', description: "Aterosklerotik yurak kasalligi",                severity: 'Severe',   diagnosis_date: '2025-04-03', patient_id: 1 },
    { icd_code: 'G43.909',description: "Migren, aniqlanmagan turi",                     severity: 'Mild',     diagnosis_date: '2025-01-20', patient_id: 2 },
    { icd_code: 'E11.9',  description: "2-tip qandli diabet (asoratlarsiz)",            severity: 'Moderate', diagnosis_date: '2024-11-12', patient_id: 3 },
    { icd_code: 'J18.9',  description: "Pnevmoniya, qo'zg'atuvchisi aniqlanmagan",      severity: 'Severe',   diagnosis_date: '2025-03-08', patient_id: 3 },
    { icd_code: 'L20.9',  description: "Atopik dermatit, aniqlanmagan turi",            severity: 'Mild',     diagnosis_date: '2025-05-01', patient_id: 4 },
    { icd_code: 'M54.5',  description: "Bel sohasidagi og'riqlar",                      severity: 'Moderate', diagnosis_date: '2025-02-28', patient_id: 5 },
    { icd_code: 'I50.9',  description: "Yurak yetishmovchiligi",                        severity: 'Critical', diagnosis_date: '2025-04-21', patient_id: 5 },
    { icd_code: 'G40.909',description: "Epilepsiya, aniqlanmagan turi",                 severity: 'Severe',   diagnosis_date: '2025-03-15', patient_id: 6 },
  ];

  const illnessTx = db.transaction((rows) => rows.forEach((i) => insertIllness.run(
    i.icd_code, i.description, i.severity, i.diagnosis_date, i.patient_id
  )));
  illnessTx(illnesses);
};
