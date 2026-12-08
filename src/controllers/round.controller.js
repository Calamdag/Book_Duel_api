const { matchedData } = require('express-validator');
const roundService = require('../services/round.service');
const { toJson } = require('./round-json');

async function start(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const { round, question } = await roundService.start(code, req.user);
  res.status(201).json(toJson(round, question));
}

module.exports = { start };