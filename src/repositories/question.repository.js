const { Op } = require('sequelize');
const { sequelize, Question, Choice } = require('../models');

// Every read loads a question WITH its choices in one query (include),
// choices in order 0, 1, 2, 3.
const withChoices = { model: Choice };
const choiceOrder = [Choice, 'position', 'ASC'];

function findAllInSet(questionSetId) {
  return Question.findAll({
    where: { question_set_id: questionSetId },
    include: [withChoices],
    order: [['position', 'ASC'], choiceOrder],
  });
}

function findInSet(questionSetId, questionId) {
  return Question.findOne({
    where: { question_id: questionId, question_set_id: questionSetId },
    include: [withChoices],
    order: [choiceOrder],
  });
}

// The question at one place of the set (1, 2, 3...), or null: this is how a game
// finds "the next question".
function findByPosition(questionSetId, position) {
  return Question.findOne({
    where: { question_set_id: questionSetId, position },
    include: [withChoices],
    order: [choiceOrder],
  });
}

function countInSet(questionSetId) {
  return Question.count({ where: { question_set_id: questionSetId } });
}

// A question and its choices are saved all together or not at all.
// The server decides every position: the question goes last, the choices get 0, 1, 2...
function createWithChoices({ questionSetId, text, type, timeLimitSec, choices, correctIndex }) {
  return sequelize.transaction(async (t) => {
    const last = await Question.max('position', { where: { question_set_id: questionSetId }, transaction: t });
    const question = await Question.create(
      {
        question_set_id: questionSetId,
        text,
        type,
        time_limit_sec: timeLimitSec,
        position: (last || 0) + 1,
      },
      { transaction: t }
    );
    await Choice.bulkCreate(
      choices.map((choiceText, index) => ({
        question_id: question.question_id,
        text: choiceText,
        position: index,
        is_correct: index === correctIndex,
      })),
      { transaction: t }
    );
    return Question.findByPk(question.question_id, {
      include: [withChoices],
      order: [choiceOrder],
      transaction: t,
    });
  });
}

function update(question, changes) {
  return question.update(changes);
}

// Deleting a question also closes the gap in the numbering (1, 2, 3 ... with no hole),
// because the game asks the questions one by one. (question_set_id, position) is UNIQUE,
// so the later questions are first moved out of the way, then moved back one place lower.
function removeAndCloseGap(question) {
  const { question_set_id: questionSetId, position } = question;
  return sequelize.transaction(async (t) => {
    await Choice.destroy({ where: { question_id: question.question_id }, transaction: t });
    await question.destroy({ transaction: t });
    await Question.update(
      { position: sequelize.literal('position + 1000') },
      { where: { question_set_id: questionSetId, position: { [Op.gt]: position } }, transaction: t }
    );
    await Question.update(
      { position: sequelize.literal('position - 1001') },
      { where: { question_set_id: questionSetId, position: { [Op.gt]: 1000 } }, transaction: t }
    );
  });
}

module.exports = {
  findAllInSet,
  findInSet,
  findByPosition,
  countInSet,
  createWithChoices,
  update,
  removeAndCloseGap,
};