CREATE TABLE IF NOT EXISTS illnesses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  icd_code TEXT NOT NULL,
  description TEXT NOT NULL,
  severity TEXT NOT NULL CHECK(severity IN ('Mild', 'Moderate', 'Severe', 'Critical')),
  diagnosis_date TEXT NOT NULL,
  patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_illnesses_patient_id ON illnesses(patient_id);
CREATE INDEX IF NOT EXISTS idx_illnesses_severity ON illnesses(severity);
CREATE INDEX IF NOT EXISTS idx_illnesses_icd_code ON illnesses(icd_code);
