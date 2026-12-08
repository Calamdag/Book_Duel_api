// A database rule was broken -> what the client should hear.
// The key is the constraint name from YOUR migration. PostgreSQL names a
// foreign key "<table>_<column>_fkey" when the migration does not name it,
// and a UNIQUE column "<table>_<column>_key".
//
// A constraint that is not listed here still answers 409, with the code CONFLICT.
module.exports = {
  // Registering with a school ID or an email that already has an account.
  users_school_id_key: {
    status: 409,
    code: 'SCHOOL_ID_TAKEN',
    message: 'An account with this school ID already exists.',
  },
  users_email_key: {
    status: 409,
    code: 'EMAIL_TAKEN',
    message: 'An account with this email already exists.',
  },

  // Two requests add a question to the same set in the same instant.
  questions_question_set_position_unique: {
    status: 409,
    code: 'POSITION_TAKEN',
    message: 'Another request added a question at the same moment. Try again.',
  },

  // Two requests start the same round in the same instant.
  rounds_session_round_number_unique: {
    status: 409,
    code: 'ROUND_IN_PROGRESS',
    message: 'A round was just started. Read the current round.',
  },

  // One player answers twice in the same instant.
  answers_player_round_unique: {
    status: 409,
    code: 'ALREADY_ANSWERED',
    message: 'You already answered in this round.',
  },

  // Two players ask for the same nickname in the same instant.
  session_players_session_nickname_unique: {
    status: 409,
    code: 'NICKNAME_TAKEN',
    message: 'That nickname is already used in this game.',
  },

  // One account asks for two seats in the same game in the same instant.
  session_players_session_user_unique: {
    status: 409,
    code: 'ALREADY_JOINED',
    message: 'This account already has a seat in this game.',
  },

  // A question set that a game used cannot be deleted.
  sessions_question_set_id_fkey: {
    status: 409,
    code: 'QUESTION_SET_IN_USE',
    message: 'This question set was used in a game and cannot be deleted.',
  },
};