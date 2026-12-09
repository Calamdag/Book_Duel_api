// UNIT tests: login failures throw the same error (INVALID_CREDENTIALS)
jest.mock('../../src/repositories/user.repository', () => ({
  findForLogin: jest.fn(),
}));
jest.mock('../../src/security/password', () => ({
  hash: jest.fn(),
  matches: jest.fn(),
}));

const { login } = require('../../src/services/auth.service');

test('a wrong password throws INVALID_CREDENTIALS', async () => {
  const userRepository = require('../../src/repositories/user.repository');
  const passwords = require('../../src/security/password');

  userRepository.findForLogin.mockResolvedValue({
    id: 1,
    school_id: '2099-0001',
    password_hash: 'hashed',
  });
  passwords.matches.mockResolvedValue(false);

  await expect(login({ school_id: '2099-0001', password: 'wrong' })).rejects.toMatchObject({
    code: 'INVALID_CREDENTIALS',
  });
});

test('an unknown school ID throws the same INVALID_CREDENTIALS', async () => {
  const userRepository = require('../../src/repositories/user.repository');
  const passwords = require('../../src/security/password');

  userRepository.findForLogin.mockResolvedValue(null);
  passwords.matches.mockResolvedValue(false);

  await expect(login({ school_id: '9999-9999', password: 'whatever' })).rejects.toMatchObject({
    code: 'INVALID_CREDENTIALS',
  });
});
