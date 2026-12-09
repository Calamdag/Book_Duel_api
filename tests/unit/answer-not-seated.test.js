// UNIT test: an answer is refused when the user has no seat, and the answer is never created.
jest.mock('../../src/repositories/answer.repository', () => ({
  create: jest.fn(),
  findOne: jest.fn(),
}));
jest.mock('../../src/repositories/player.repository', () => ({
  findSeat: jest.fn(),
}));
jest.mock('../../src/services/session.service', () => ({
  findOrFail: jest.fn(),
}));
jest.mock('../../src/services/resolution.service', () => ({
  closeIfDue: jest.fn(),
}));

const { submit } = require('../../src/services/answer.service');

test('an answer is refused when not seated and create is not called', async () => {
  const sessionService = require('../../src/services/session.service');
  const playerRepository = require('../../src/repositories/player.repository');
  const resolutionService = require('../../src/services/resolution.service');
  const answerRepository = require('../../src/repositories/answer.repository');

  sessionService.findOrFail.mockResolvedValue({ session_id: 1, status: 'waiting' });
  playerRepository.findSeat.mockResolvedValue(null); // the user has no seat in this game
  resolutionService.closeIfDue.mockResolvedValue({ round_id: 1, status: 'open', question_id: 1 });

  await expect(
    submit('ABC123', { question_id: 1, choice_index: 0 }, { user_id: 9 }),
  ).rejects.toMatchObject({ code: 'NOT_YOUR_SESSION' });
  expect(answerRepository.create).not.toHaveBeenCalled();
});
