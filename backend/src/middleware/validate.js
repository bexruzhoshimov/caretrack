const { HttpError } = require('../utils/helpers');

/**
 * Tiny validation helper: pass an array of rule objects.
 * Each rule = { field, required?, type?, enum?, validator?, label? }
 *
 * type: 'string' | 'number' | 'email' | 'date' | 'icd'
 * validator: (value, body) => true | string (error message)
 *
 * Returns 400 with details on failure.
 */
const { isValidEmail, isValidIcdCode, isValidDate } = require('../utils/helpers');

function checkType(value, type) {
  switch (type) {
    case 'string':
      return typeof value === 'string';
    case 'number':
      return typeof value === 'number' && !Number.isNaN(value);
    case 'email':
      return isValidEmail(value);
    case 'date':
      return isValidDate(value);
    case 'icd':
      return isValidIcdCode(value);
    default:
      return true;
  }
}

function validateBody(rules) {
  return (req, res, next) => {
    const errors = [];
    const body = req.body || {};

    for (const rule of rules) {
      const { field, required, type, enum: allowed, validator, label } = rule;
      const value = body[field];
      const labelText = label || field;

      const isMissing = value === undefined || value === null || value === '';

      if (isMissing) {
        if (required) {
          errors.push(`${labelText} is required.`);
        }
        continue;
      }

      if (type && !checkType(value, type)) {
        errors.push(`${labelText} must be a valid ${type}.`);
        continue;
      }

      if (allowed && !allowed.includes(value)) {
        errors.push(`${labelText} must be one of: ${allowed.join(', ')}.`);
        continue;
      }

      if (validator) {
        const result = validator(value, body);
        if (result !== true) {
          errors.push(typeof result === 'string' ? result : `${labelText} is invalid.`);
        }
      }
    }

    if (errors.length > 0) {
      return next(new HttpError(400, 'Validation failed.', errors));
    }

    return next();
  };
}

module.exports = { validateBody };
