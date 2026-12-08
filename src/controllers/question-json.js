// What the owner of a set sees of a question, including the correct answer.
// Players never get these endpoints: the whole /question-sets router is for hosts.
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

module.exports = { toJson };