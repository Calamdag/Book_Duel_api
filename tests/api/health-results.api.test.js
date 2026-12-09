// HTTP tests for the Hub endpoints (health, game-info, results).
const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

test('GET /health answers 200 with database up', async () => {
  const res = await request(app).get('/api/v1/health');
  expect(res.status).toBe(200);
  expect(res.body.database).toBe('up');
});

test('an unknown address answers 404 in the error format', async () => {
  const res = await request(app).get('/api/v1/nowhere');
  expect(res.status).toBe(404);
  expect(res.body.error).toEqual({ code: expect.any(String), message: expect.any(String) });
});

test('GET /results without the Hub key answers 401', async () => {
  const res = await request(app).get('/api/v1/results');
  expect(res.status).toBe(401);
});

test('GET /results with the Hub key answers 200', async () => {
  const res = await request(app).get('/api/v1/results').set('X-Hub-Key', process.env.HUB_API_KEY);
  expect(res.status).toBe(200);
});
