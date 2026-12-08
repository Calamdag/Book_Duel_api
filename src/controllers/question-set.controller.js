const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');
const { envelope } = require('../utils/paginate');
const questionJson = require('./question-json');

// What a client is allowed to see of a question set.
function toJson(questionSet) {
  return {
    id: questionSet.question_set_id,
    title: questionSet.title,
    description: questionSet.description,
    subject: questionSet.subject,
    grade_level: questionSet.grade_level,
    cover_url: questionSet.cover_path,
    host_id: questionSet.host_id,
    created_at: questionSet.created_at,
  };
}

// The answer is { data: [...], meta: { page, limit, total, pages } }.
async function list(req, res) {
  const query = matchedData(req, { locations: ['query'] });
  const { rows, count } = await questionSetService.list(req.user, query);
  res.status(200).json(envelope(rows.map(toJson), count, { page: query.page, limit: query.limit }));
}

// GET /question-sets/:id           the set
// GET /question-sets/:id?include=questions   the set with its questions and choices
async function get(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const { include } = matchedData(req, { locations: ['query'] });
  const includeQuestions = include === 'questions';
  const questionSet = await questionSetService.get(id, req.user, { includeQuestions });
  const body = toJson(questionSet);
  if (includeQuestions) body.questions = questionSet.Questions.map(questionJson.toJson);
  res.status(200).json(body);
}

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] }); // only fields that passed a rule
  const questionSet = await questionSetService.create(data, req.user);
  res.status(201).json(toJson(questionSet));
}

async function update(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.update(id, changes, req.user);
  res.status(200).json(toJson(questionSet));
}

// Runs BEFORE the upload, so a stranger's picture is never written to the disk.
async function checkCanChange(req, res, next) {
  const { id } = matchedData(req, { locations: ['params'] });
  await questionSetService.assertCanChange(id, req.user);
  next();
}

// Runs AFTER the upload: req.file is the picture the server saved.
async function uploadCover(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const questionSet = await questionSetService.setCover(id, req.file.filename, req.user);
  res.status(200).json(toJson(questionSet));
}

async function remove(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  await questionSetService.remove(id, req.user);
  res.status(204).end();
}

module.exports = { list, get, create, update, checkCanChange, uploadCover, remove };