const { query } = require('express-validator');
const { codeParam } = require('./session.validator');

// ?limit=10 : how many places to show. A game holds at most 30 players.
const readRules = [
  codeParam,
  query('limit')
    .optional()
    .isInt({ min: 1, max: 30 }).withMessage('limit must be a whole number from 1 to 30')
    .toInt(),
];

module.exports = { readRules };