// Admin work on accounts. No req or res here.
const userRepository = require('../repositories/user.repository');
const { notFound, conflict } = require('../errors/app-error');

function list() {
  return userRepository.findAll();
}

// actingUser is req.user: the admin who sends the request.
async function changeRole(id, role, actingUser) {
  // An admin who demotes themselves could leave the system with no admin.
  if (actingUser.user_id === id) {
    throw conflict('CANNOT_CHANGE_OWN_ROLE', 'An admin cannot change their own role.');
  }

  const user = await userRepository.findById(id);
  if (!user) throw notFound('USER_NOT_FOUND', `No account has the id ${id}.`);

  return userRepository.update(user, { role });
}

module.exports = { list, changeRole };