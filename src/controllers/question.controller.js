const { matchedData } = require('express-validator');
const questionService = require('../services/question.service');
const { envelope } = require('../utils/paginate');

// What the owner of a set sees of a question, including the correct answer.
// (Players never get these endpoints: the whole /question-sets router is for hosts.)
function toJson(question) {
  const choices = [...question.Choices].sort((a, b) => a.position - b.position);
  const correct = choices.find((choice) => choice.is_correct);
  return {
    id: question.question_id,
    text: question.text,
    type: question.type,
    time_limit_sec: question.time_limit_sec,
    position: question.position,
    choices: choices.map((choice) => ({ choice_index: choice.position, text: choice.text })),
    correct_index: correct ? correct.position : null,
  };
}

// A set holds at most 50 questions, so one answer always holds all of them.
async function list(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const questions = await questionService.listForSet(id, req.user);
  res.status(200).json(envelope(questions.map(toJson), questions.length, { page: 1, limit: 50 }));
}

async function get(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  const question = await questionService.get(id, questionId, req.user);
  res.status(200).json(toJson(question));
}

async function create(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'] });
  const question = await questionService.create(id, data, req.user);
  res.status(201).json(toJson(question));
}

async function update(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const question = await questionService.update(id, questionId, changes, req.user);
  res.status(200).json(toJson(question));
}

async function remove(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  await questionService.remove(id, questionId, req.user);
  res.status(204).end();
}

module.exports = { list, get, create, update, remove };