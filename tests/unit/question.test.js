// UNIT test: a true/false question with 3 choices is rejected.
jest.mock('../../src/services/question-set.service', () => ({
  assertCanChange: jest.fn(),
}));
jest.mock('../../src/repositories/question.repository', () => ({
  countInSet: jest.fn(),
  createWithChoices: jest.fn(),
}));

const { create } = require('../../src/services/question.service');

test('a true/false question with 3 choices is rejected', async () => {
  const questionSetService = require('../../src/services/question-set.service');
  const questionRepository = require('../../src/repositories/question.repository');

  questionSetService.assertCanChange.mockResolvedValue(undefined);
  questionRepository.countInSet.mockResolvedValue(0);

  await expect(
    create(1, {
      type: 'true_false',
      text: 'Is this true?',
      choices: ['True', 'False', 'Maybe'],
      correct_index: 0,
    }, { user_id: 1 }),
  ).rejects.toMatchObject({ code: 'INVALID_CHOICES' });
  expect(questionRepository.createWithChoices).not.toHaveBeenCalled();
});
