const { Op } = require('sequelize');
const { QuestionSet, Question, Choice, Session } = require('../models');
const { toOffset } = require('../utils/paginate');

function findAll() {
  return QuestionSet.findAll({ order: [['question_set_id', 'ASC']] });
}

function findAllByHost(hostId) {
  return QuestionSet.findAll({
    where: { host_id: hostId },
    order: [['question_set_id', 'ASC']],
  });
}

// One page of sets, with the total, for the list endpoint.
// hostId null = every set (an admin). q searches the title. sort is already
// checked against an allow-list by the validator, so it is safe to use here.
function findPage({ hostId, q, sort = 'question_set_id', order = 'asc', page, limit }) {
  const where = {};
  if (hostId) where.host_id = hostId;
  if (q) {
    // The search word is bound as a value; % and _ in it are escaped so they are plain characters.
    const escaped = q.replace(/[\\%_]/g, '\\$&');
    where.title = { [Op.iLike]: `%${escaped}%` };
  }
  return QuestionSet.findAndCountAll({
    where,
    order: [[sort, order.toUpperCase()], ['question_set_id', 'ASC']],
    ...toOffset({ page, limit }),
  });
}

// A row, or null. With includeQuestions, the set comes with its questions and their
// choices in ONE query (include), in order: no query per question (the N+1 problem).
function findById(id, { includeQuestions = false } = {}) {
  if (!includeQuestions) return QuestionSet.findByPk(id);
  return QuestionSet.findByPk(id, {
    include: [{ model: Question, include: [Choice] }],
    order: [
      [Question, 'position', 'ASC'],
      [Question, Choice, 'position', 'ASC'],
    ],
  });
}

// True when at least one game (session) was made from this set.
async function isUsed(questionSetId) {
  const games = await Session.count({ where: { question_set_id: questionSetId } });
  return games > 0;
}

function create(data) {
  return QuestionSet.create(data);
}

function update(questionSet, changes) {
  return questionSet.update(changes);
}

function remove(questionSet) {
  return questionSet.destroy();
}

module.exports = { findAll, findAllByHost, findPage, findById, isUsed, create, update, remove };