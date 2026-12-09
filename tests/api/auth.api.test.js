// HTTP tests for the accounts module (supertest, against the TEST database).
const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

test('POST /auth/register answers 201 without the password or its hash', async () => {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ school_id: '2099-0103', full_name: 'Test User', email: 'test@example.com', password: 'TestPass-123' });
  expect(res.status).toBe(201);
  expect(res.body.password).toBeUndefined();
  expect(res.body.password_hash).toBeUndefined();
});

test('POST /auth/register a weak password answers 400', async () => {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ school_id: '2099-0104', full_name: 'Weak', email: 'weak@example.com', password: 'weak' });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_FAILED');
});

test('POST /auth/register a taken school ID answers 409', async () => {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ school_id: '2099-0001', full_name: 'Dup', email: 'dup@example.com', password: 'DupPass-123' });
  expect(res.status).toBe(409);
  expect(res.body.error.code).toBe('SCHOOL_ID_TAKEN');
});

test('POST /auth/login answers 200 with a token', async () => {
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ school_id: '2099-0001', password: 'Duel-Reads-731' });
  expect(res.status).toBe(200);
  expect(res.body.token).toBeDefined();
});

test('GET /auth/me with no token answers 401', async () => {
  const res = await request(app).get('/api/v1/auth/me');
  expect(res.status).toBe(401);
  expect(res.body.error.code).toBe('AUTH_REQUIRED');
});

test('GET /auth/me with the token answers 200', async () => {
  const token = await bearer('2099-0001');
  const res = await request(app).get('/api/v1/auth/me').set('Authorization', token);
  expect(res.status).toBe(200);
  expect(res.body.user.school_id).toBe('2099-0001');
});
