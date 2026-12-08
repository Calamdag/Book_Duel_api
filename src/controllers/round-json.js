function sortedChoices(question) {
  return [...question.Choices].sort((a, b) => a.position - b.position);
}

// A question as a PLAYER may see it: the choices, and NEVER which one is correct
// (Game Concept rule BR-07).
function questionJson(question) {
  return {
    id: question.question_id,
    text: question.text,
    type: question.type,
    time_limit_sec: question.time_limit_sec,
    choices: sortedChoices(question).map((choice) => ({
      choice_index: choice.position,
      text: choice.text,
    })),
  };
}

// An OPEN round: the question, the deadline and how many seconds are left.
function toJson(round, question, now = new Date()) {
  return {
    round_no: round.round_no,
    status: round.status,
    started_at: round.started_at,
    deadline_at: round.deadline_at,
    seconds_left: Math.max(0, Math.ceil((new Date(round.deadline_at) - now) / 1000)),
    question: questionJson(question),
  };
}

// One line of a result. was_correct is null when the player gave no answer.
function lineJson(answer) {
  return {
    answered: answer.choice_id !== null,
    was_correct: answer.is_correct,
    damage_taken: answer.damage_taken,
    score_earned: answer.score_earned,
  };
}

// A CLOSED round: the player sees only their own result; the host sees every player's.
function toResultJson({ round, question, role, seat, answers }) {
  const base = {
    round_no: round.round_no,
    status: round.status,
    is_voided: round.is_voided,
    closed_at: round.closed_at,
    question: { id: question.question_id, text: question.text, type: question.type },
  };

  if (role === 'host') {
    return {
      ...base,
      players: answers.map((answer) => ({
        nickname: answer.SessionPlayer.nickname,
        ...lineJson(answer),
        hp: answer.SessionPlayer.hp,
        alive: !answer.SessionPlayer.is_eliminated,
      })),
    };
  }

  const own = answers[0];
  return {
    ...base,
    you: {
      ...(own ? lineJson(own) : { answered: false, was_correct: null, damage_taken: 0, score_earned: 0 }),
      hp: seat.hp,
      score: seat.score,
      alive: !seat.is_eliminated,
    },
  };
}

module.exports = { toJson, toResultJson };