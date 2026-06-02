const express = require('express');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { validateBody } = require('../middleware/validate');
const { HttpError } = require('../utils/helpers');

const router = express.Router();

const patientRules = [
  { field: 'first_name', required: true, type: 'string', label: 'First name' },
  { field: 'last_name', required: true, type: 'string', label: 'Last name' },
  { field: 'date_of_birth', required: true, type: 'date', label: 'Date of birth' },
  { field: 'gender', required: true, enum: ['Male', 'Female', 'Other'] },
  { field: 'phone', required: false, type: 'string' },
  { field: 'email', required: false, type: 'email' },
  { field: 'address', required: false, type: 'string' },
  {
    field: 'doctor_id',
    required: false,
    validator: (v) => {
      if (v === null || v === '') return true;
      const id = Number(v);
      if (!Number.isInteger(id) || id <= 0) return 'doctor_id must be a positive integer.';
      if (!Doctor.findById(id)) return 'Assigned doctor does not exist.';
      return true;
    },
  },
];

router.use(authenticate);

// GET /api/patients  (admin, clinician, receptionist)
router.get('/', requireRole('admin', 'clinician', 'receptionist'), (req, res, next) => {
  try {
    const { search, doctor_id } = req.query;
    const patients = Patient.list({
      search,
      doctorId: doctor_id ? parseInt(doctor_id, 10) : undefined,
    });
    res.json({ data: patients });
  } catch (err) {
    next(err);
  }
});

// GET /api/patients/:id  (full profile with doctor + illnesses)
router.get('/:id', requireRole('admin', 'clinician', 'receptionist'), (req, res, next) => {
  try {
    const profile = Patient.findFullProfile(req.params.id);
    if (!profile) throw new HttpError(404, 'Patient not found.');
    res.json({ data: profile });
  } catch (err) {
    next(err);
  }
});

// POST /api/patients  [admin, receptionist]
router.post(
  '/',
  requireRole('admin', 'receptionist'),
  validateBody(patientRules),
  (req, res, next) => {
    try {
      const patient = Patient.create(req.body);
      res.status(201).json({ data: patient });
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/patients/:id  [admin, clinician]
router.put(
  '/:id',
  requireRole('admin', 'clinician'),
  validateBody(patientRules),
  (req, res, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      const existing = Patient.findById(id);
      if (!existing) throw new HttpError(404, 'Patient not found.');
      const patient = Patient.update(id, req.body);
      res.json({ data: patient });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/patients/:id  [admin only]
router.delete('/:id', requireRole('admin'), (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const ok = Patient.remove(id);
    if (!ok) throw new HttpError(404, 'Patient not found.');
    res.json({ message: 'Patient deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
