const fs = require('fs/promises');
const path = require('path');
const questionSetRepository = require('../repositories/question-set.repository');
const { notFound, forbidden, conflict } = require('../errors/app-error');

async function findOrFail(id, options) {
  const questionSet = await questionSetRepository.findById(id, options);
  if (!questionSet) {
    throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${id}.`);
  }
  return questionSet;
}

function isOwner(questionSet, user) {
  return questionSet.host_id === user.user_id || user.role === 'ADMIN';
}

// Rule: a host sees their own sets. An admin sees every set.
// Answers { rows, count }: one page of sets and the total number of matches.
function list(user, { q, sort, order, page = 1, limit = 10 } = {}) {
  const hostId = user.role === 'ADMIN' ? null : user.user_id;
  return questionSetRepository.findPage({ hostId, q, sort, order, page, limit });
}

// Rule: a set can be read only by its owner or an admin.
// includeQuestions loads the questions and their choices in the same query.
async function get(id, user, { includeQuestions = false } = {}) {
  const questionSet = await findOrFail(id, { includeQuestions });
  if (!isOwner(questionSet, user)) {
    throw forbidden('This question set belongs to another host.', 'NOT_YOUR_QUESTION_SET');
  }
  return questionSet;
}

// Rule: the owner is the caller. A client can never choose host_id.
function create(data, user) {
  return questionSetRepository.create({ ...data, host_id: user.user_id });
}

// Rule: only the owner (or an admin) may change a set, and a set that a game
// used is frozen (copy it to change it). Checked in this order: 404, 403, 409.
async function assertCanChange(id, user) {
  const questionSet = await findOrFail(id);
  if (!isOwner(questionSet, user)) {
    throw forbidden('This question set belongs to another host.', 'NOT_YOUR_QUESTION_SET');
  }
  if (await questionSetRepository.isUsed(id)) {
    throw conflict('QUESTION_SET_IN_USE', 'This question set was used in a game and cannot be changed.');
  }
  return questionSet;
}

async function update(id, changes, user) {
  const questionSet = await assertCanChange(id, user);
  return questionSetRepository.update(questionSet, changes);
}

// Rule: the cover is a picture the server already saved. The old picture is removed.
async function setCover(id, filename, user) {
  const questionSet = await assertCanChange(id, user);
  const oldPath = questionSet.cover_path;
  const updated = await questionSetRepository.update(questionSet, {
    cover_path: `/uploads/covers/${filename}`,
  });
  if (oldPath) {
    // Best effort: a missing old file must not fail the request.
    await fs.unlink(path.join(__dirname, '..', '..', oldPath)).catch(() => {});
  }
  return updated;
}

// Rule: only the owner (or an admin) may delete a set, and not a set that a game used.
// The database deletes the set's questions and choices with it (ON DELETE CASCADE).
async function remove(id, user) {
  const questionSet = await assertCanChange(id, user);
  await questionSetRepository.remove(questionSet);
}

module.exports = { list, get, create, assertCanChange, update, setCover, remove };