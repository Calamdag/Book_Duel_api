const questionSetService = require('./question-set.service');
const questionRepository = require('../repositories/question.repository');
const { notFound, conflict, badRequest } = require('../errors/app-error');

const MAX_QUESTIONS = 50;

async function findOrFail(questionSetId, questionId) {
  const question = await questionRepository.findInSet(questionSetId, questionId);
  if (!question) {
    throw notFound(
      'QUESTION_NOT_FOUND',
      `Question set ${questionSetId} has no question with the id ${questionId}.`
    );
  }
  return question;
}

// Rule: only the owner (or an admin) may read the questions of a set (they include
// the correct answer).
async function listForSet(questionSetId, user) {
  await questionSetService.get(questionSetId, user); // 404 or 403
  return questionRepository.findAllInSet(questionSetId);
}

async function get(questionSetId, questionId, user) {
  await questionSetService.get(questionSetId, user);
  return findOrFail(questionSetId, questionId);
}

// Rules: the owner only; not a set that a game used; at most 50 questions;
// a true/false question has exactly 2 choices.
async function create(questionSetId, data, user) {
  await questionSetService.assertCanChange(questionSetId, user); // 404, 403, 409

  if (data.type === 'true_false' && data.choices.length !== 2) {
    throw badRequest('INVALID_CHOICES', 'A true/false question has exactly 2 choices.');
  }
  if ((await questionRepository.countInSet(questionSetId)) >= MAX_QUESTIONS) {
    throw conflict('QUESTION_LIMIT_REACHED', `A question set holds at most ${MAX_QUESTIONS} questions.`);
  }

  return questionRepository.createWithChoices({
    questionSetId,
    text: data.text,
    type: data.type,
    timeLimitSec: data.time_limit_sec,
    choices: data.choices,
    correctIndex: data.correct_index,
  });
}

// Only the wording and the time limit can change. To change the type or the choices,
// delete the question and add it again.
async function update(questionSetId, questionId, changes, user) {
  await questionSetService.assertCanChange(questionSetId, user);
  const question = await findOrFail(questionSetId, questionId);
  return questionRepository.update(question, changes);
}

async function remove(questionSetId, questionId, user) {
  await questionSetService.assertCanChange(questionSetId, user);
  const question = await findOrFail(questionSetId, questionId);
  await questionRepository.removeAndCloseGap(question);
}

module.exports = { listForSet, get, create, update, remove };