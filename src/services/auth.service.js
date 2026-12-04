// Accounts: register and log in. No req or res here: the controller handles HTTP.
const userRepository = require('../repositories/user.repository');
const passwords = require('../security/password');
const tokens = require('../security/token');
const { unauthorized } = require('../errors/app-error');

// Anyone can register, and always as a PLAYER. A "role" in the body never gets here
// (it has no validation rule, so matchedData drops it).
// A taken school ID or email breaks a UNIQUE constraint of the users table;
// constraint-map.js turns that into a 409.
async function register({ school_id, full_name, email, password }) {
  const password_hash = await passwords.hash(password);
  return userRepository.create({ school_id, full_name, email, role: 'PLAYER', password_hash });
}

// A wrong password and an unknown school ID give the SAME answer, so the login
// cannot be used to find out which accounts exist.
async function login({ school_id, password }) {
  const user = await userRepository.findForLogin(school_id);
  const ok = await passwords.matches(password, user ? user.password_hash : null);
  if (!ok) throw unauthorized('School ID or password is wrong.', 'INVALID_CREDENTIALS');

  const token = tokens.issue(user);
  const { iat, exp } = tokens.verify(token);
  return { token, expires_in: exp - iat, user };
}

module.exports = { register, login };