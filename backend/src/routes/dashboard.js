const express = require('express');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Illness = require('../models/Illness');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

// GET /api/dashboard/stats
router.get('/stats', (req, res, next) => {
  try {
    res.json({
      data: {
        totals: {
          doctors: Doctor.countAll(),
          patients: Patient.countAll(),
          illnesses: Illness.countAll(),
        },
        severity: Illness.countBySeverity(),
        recentPatients: Patient.recent(5),
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
