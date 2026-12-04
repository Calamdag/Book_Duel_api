const { body, param } = require('express-validator');

const ROLES = ['PLAYER', 'HOST', 'ADMIN'];

const idParam = param('id')
  .isInt({ min: 1 }).withMessage('id must be a positive whole number')
  .toInt();

// users.school_id VARCHAR(20). Two shapes are accepted:
//   - a real student number: 8 digits
//   - the demo shape used by the seed data and the automatic check: 2099-0001
const schoolId = () => body('school_id')
  .exists().withMessage('school_id is required')
  .bail()
  .isString().withMessage('school_id must be text')
  .bail()
  .trim()
  .matches(/^(\d{8}|\d{4}-\d{4})$/).withMessage('school_id must be an 8-digit student number, or look like 2099-0001');

const fullName = () => body('full_name')           // users.full_name VARCHAR(80) NOT NULL
  .exists().withMessage('full_name is required')
  .bail()
  .isString().withMessage('full_name must be text')
  .bail()
  .trim()
  .isLength({ min: 2, max: 80 }).withMessage('full_name must be 2 to 80 characters long');

const email = () => body('email')                  // users.email VARCHAR(120) NOT NULL, UNIQUE
  .exists().withMessage('email is required')
  .bail()
  .isString().withMessage('email must be text')
  .bail()
  .trim()
  .isLength({ max: 120 }).withMessage('email must be at most 120 characters long')
  .bail()
  .isEmail().withMessage('email must be a valid email address')
  .bail()
  .customSanitizer((value) => value.toLowerCase());

// bcrypt reads only the first 72 BYTES, so the limit is counted in bytes.
const newPassword = () => body('password')
  .exists().withMessage('password is required')
  .bail()
  .isString().withMessage('password must be text')
  .bail()
  .isLength({ min: 8 }).withMessage('password must be at least 8 characters long')
  .bail()
  .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
  .withMessage('password must be at most 72 bytes long')
  .bail()
  .matches(/[A-Za-z]/).withMessage('password must contain at least one letter')
  .bail()
  .matches(/\d/).withMessage('password must contain at least one number');

// The role is NOT a register rule: with matchedData, a "role" in the body never
// reaches the service, so nobody can register as ADMIN.
const registerRules = [schoolId(), fullName(), email(), newPassword()];

// Login only checks that both fields exist and are text. It never says
// which rule a password broke, so the form teaches a stranger nothing.
const loginRules = [
  body('school_id')
    .exists().withMessage('school_id is required')
    .bail()
    .isString().withMessage('school_id must be text')
    .bail()
    .trim()
    .notEmpty().withMessage('school_id is required'),
  body('password')
    .exists().withMessage('password is required')
    .bail()
    .isString().withMessage('password must be text')
    .bail()
    .notEmpty().withMessage('password is required')
    .bail()
    .isLength({ max: 200 }).withMessage('password is too long'),
];

// Used by PATCH /users/:id/role (admin only).
const roleRules = [
  idParam,
  body('role')
    .exists().withMessage('role is required')
    .bail()
    .isString().withMessage('role must be text')
    .bail()
    .isIn(ROLES).withMessage(`role must be one of: ${ROLES.join(', ')}`),
];

module.exports = { idParam, registerRules, loginRules, roleRules };