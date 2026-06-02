const express = require('express');
const Illness = require('../models/Illness');
const Patient = require('../models/Patient');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { validateBody } = require('../middleware/validate');
const { HttpError } = require('../utils/helpers');

const router = express.Router();

const illnessRules = [
  { field: 'icd_code', required: true, type: 'icd', label: 'ICD code' },
  { field: 'description', required: true, type: 'string' },
  { field: 'severity', required: true, enum: ['Mild', 'Moderate', 'Severe', 'Critical'] },
  { field: 'diagnosis_date', required: true, type: 'date', label: 'Diagnosis date' },
  {
    field: 'patient_id',
    required: true,
    validator: (v) => {
      const id = Number(v);
      if (!Number.isInteger(id) || id <= 0) return 'patient_id must be a positive integer.';
      if (!Patient.findById(id)) return 'Patient does not exist.';
      return true;
    },
  },
];

router.use(authenticate);

// GET /api/illnesses  [admin, clinician]
router.get('/', requireRole('admin', 'clinician'), (req, res, next) => {
  try {
    const { search, severity, patient_id } = req.query;
    const illnesses = Illness.list({
      search,
      severity,
      patientId: patient_id ? parseInt(patient_id, 10) : undefined,
    });
    res.json({ data: illnesses });
  } catch (err) {
    next(err);
  }
});

// GET /api/illnesses/:id  [admin, clinician]
router.get('/:id', requireRole('admin', 'clinician'), (req, res, next) => {
  try {
    const illness = Illness.findById(req.params.id);
    if (!illness) throw new HttpError(404, 'Illness record not found.');
    res.json({ data: illness });
  } catch (err) {
    next(err);
  }
});

// POST /api/illnesses  [admin, clinician]
router.post(
  '/',
  requireRole('admin', 'clinician'),
  validateBody(illnessRules),
  (req, res, next) => {
    try {
      const illness = Illness.create(req.body);
      res.status(201).json({ data: illness });
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/illnesses/:id  [admin, clinician]
router.put(
  '/:id',
  requireRole('admin', 'clinician'),
  validateBody(illnessRules),
  (req, res, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      const updated = Illness.update(id, req.body);
      if (!updated) throw new HttpError(404, 'Illness record not found.');
      res.json({ data: updated });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/illnesses/:id  [admin only]
router.delete('/:id', requireRole('admin'), (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const ok = Illness.remove(id);
    if (!ok) throw new HttpError(404, 'Illness record not found.');
    res.json({ message: 'Illness record deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
