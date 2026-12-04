// What a client is allowed to see of an account. The password hash is NEVER here:
// this is the only place that decides which fields leave the API.
function toJson(user) {
  return {
    id: user.user_id,
    school_id: user.school_id,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
  };
}

module.exports = { toJson };