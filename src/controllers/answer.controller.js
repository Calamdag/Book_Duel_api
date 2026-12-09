const { matchedData } = require('express-validator');
const answerService = require('../services/answer.service');

// 201 only confirms that the answer was saved. It never says if it was right.
async function submit(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const body = matchedData(req, { locations: ['body'] });
  const { round, answer, roundClosed } = await answerService.submit(code, body, req.user);
  res.status(201).json({
    round_no: round.round_no,
    question_id: body.question_id,
    choice_index: body.choice_index,
    answered_at: answer.answered_at,
    round_closed: roundClosed,
  });
}

module.exports = { submit };