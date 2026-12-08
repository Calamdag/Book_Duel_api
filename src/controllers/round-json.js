// What a player or the host sees of a round that is OPEN: the question and its choices,
// and NEVER which choice is correct (Game Concept rule BR-07).
function toJson(round, question) {
  const choices = [...question.Choices].sort((a, b) => a.position - b.position);
  return {
    round_no: round.round_no,
    status: round.status,
    started_at: round.started_at,
    deadline_at: round.deadline_at,
    question: {
      id: question.question_id,
      text: question.text,
      type: question.type,
      time_limit_sec: question.time_limit_sec,
      choices: choices.map((choice) => ({ choice_index: choice.position, text: choice.text })),
    },
  };
}

module.exports = { toJson };