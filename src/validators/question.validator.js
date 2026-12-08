const { body, param } = require('express-validator');
const { envelope } = require('../utils/paginate');

const TYPES = ['multiple_choice', 'true_false'];

const setIdParam = param('id')
  .isInt({ min: 1 }).withMessage('id must be a positive whole number')
  .toInt();

const questionIdParam = param('questionId')
  .isInt({ min: 1 }).withMessage('questionId must be a positive whole number')
  .toInt();

const text = () => body('text')                    // questions.text, at least 1 character
  .exists().withMessage('text is required')
  .bail()
  .isString().withMessage('text must be text')
  .bail()
  .trim()
  .isLength({ min: 1, max: 500 }).withMessage('text must be 1 to 500 characters long');

const timeLimit = () => body('time_limit_sec')     // questions.time_limit_sec, 5 to 60, default 20
  .optional()
  .isInt({ min: 5, max: 60 }).withMessage('time_limit_sec must be a whole number from 5 to 60')
  .toInt();

// The choices are a list of texts. Their position (0, 1, 2, 3) is their place in the list.
const choices = () => body('choices')
  .exists().withMessage('choices is required')
  .bail()
  .isArray({ min: 2, max: 4 }).withMessage('choices must be a list of 2 to 4 texts');

const eachChoice = () => body('choices.*')         // choices.text VARCHAR(120)
  .isString().withMessage('each choice must be text')
  .bail()
  .trim()
  .isLength({ min: 1, max: 120 }).withMessage('each choice must be 1 to 120 characters long');

// The correct answer is ONE index, so a question can never have two correct choices.
const correctIndex = () => body('correct_index')
  .exists().withMessage('correct_index is required')
  .bail()
  .isInt({ min: 0, max: 3 }).withMessage('correct_index must be a whole number from 0 to 3')
  .toInt()
  .custom((value, { req }) => {
    const count = Array.isArray(req.body.choices) ? req.body.choices.length : 0;
    if (value >= count) throw new Error('correct_index must point to one of the choices (0 is the first)');
    return true;
  });

const createRules = [
  setIdParam,
  text(),
  body('type')
    .exists().withMessage('type is required')
    .bail()
    .isIn(TYPES).withMessage(`type must be one of: ${TYPES.join(', ')}`),
  timeLimit(),
  choices(),
  eachChoice(),
  correctIndex(),
];

// PATCH changes only the wording and the time limit. The type and the choices are
// fixed: to change them, delete the question and add it again.
const updateRules = [
  setIdParam,
  questionIdParam,
  text().optional(),
  timeLimit(),
  body().custom((value) => {
    const sent = Object.keys(value || {});
    if (['type', 'choices', 'correct_index'].some((key) => sent.includes(key))) {
      throw new Error('the type and the choices cannot be changed: delete the question and add it again');
    }
    if (!sent.some((key) => ['text', 'time_limit_sec'].includes(key))) {
      throw new Error('send at least one of: text, time_limit_sec');
    }
    return true;
  }),
];

const listRules = [setIdParam];
const oneRules = [setIdParam, questionIdParam];

module.exports = { createRules, updateRules, listRules, oneRules, envelope };