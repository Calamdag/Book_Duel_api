const { matchedData } = require('express-validator');
const roundService = require('../services/round.service');
const { toJson, toResultJson } = require('./round-json');

async function start(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const { round, question } = await roundService.start(code, req.user);
  res.status(201).json(toJson(round, question));
}

// An open round answers with the question; a closed one answers with the result.
async function current(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const view = await roundService.current(code, req.user);
  if (view.round.status === 'open') {
    return res.status(200).json(toJson(view.round, view.question));
  }
  return res.status(200).json(toResultJson(view));
}

module.exports = { start, current };