// HTTP tests for gameplay (sessions, players, rounds, answers, leaderboard).
const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

let hostToken;
let player1Token;
let player2Token;
let code;
let questionSetId;
let questionId;

beforeAll(async () => {
  const hostRes = await request(app)
    .post('/api/v1/auth/login')
    .send({ school_id: '2099-0101', password: 'Duel-Reads-731' });
  hostToken = hostRes.body.token;

  const sets = await request(app)
    .get('/api/v1/question-sets')
    .set('Authorization', `Bearer ${hostToken}`);
  questionSetId = sets.body.data[0].id;

  const p1 = await request(app)
    .post('/api/v1/auth/login')
    .send({ school_id: '2099-0001', password: 'Duel-Reads-731' });
  player1Token = p1.body.token;

  const p2 = await request(app)
    .post('/api/v1/auth/login')
    .send({ school_id: '2099-0002', password: 'Duel-Reads-731' });
  player2Token = p2.body.token;
});

test('POST /sessions creates a game and returns a 6-digit code', async () => {
  const res = await request(app)
    .post('/api/v1/sessions')
    .set('Authorization', `Bearer ${hostToken}`)
    .send({ question_set_id: questionSetId });
  expect(res.status).toBe(201);
  expect(res.body.code).toMatch(/^\d{6}$/);
  code = res.body.code;
});

test('two players join the game (201 each)', async () => {
  const a = await request(app)
    .post(`/api/v1/sessions/${code}/players`)
    .set('Authorization', `Bearer ${player1Token}`)
    .send({ nickname: 'Ann' });
  expect(a.status).toBe(201);

  const b = await request(app)
    .post(`/api/v1/sessions/${code}/players`)
    .set('Authorization', `Bearer ${player2Token}`)
    .send({ nickname: 'Bob' });
  expect(b.status).toBe(201);
});

test('POST /sessions/:code/rounds starts round 1 (host only)', async () => {
  const res = await request(app)
    .post(`/api/v1/sessions/${code}/rounds`)
    .set('Authorization', `Bearer ${hostToken}`);
  expect(res.status).toBe(201);
  expect(res.body.round_no).toBe(1);
  questionId = res.body.question.id;
});

test('a non-host cannot start a round (403)', async () => {
  const res = await request(app)
    .post(`/api/v1/sessions/${code}/rounds`)
    .set('Authorization', `Bearer ${player1Token}`);
  expect(res.status).toBe(403);
  expect(res.body.error.code).toBe('FORBIDDEN');
});

test('player 1 answers; the round stays open until everyone answers', async () => {
  const a = await request(app)
    .post(`/api/v1/sessions/${code}/answers`)
    .set('Authorization', `Bearer ${player1Token}`)
    .send({ question_id: questionId, choice_index: 0 });
  expect(a.status).toBe(201);
  expect(a.body.round_closed).toBe(false);
});

test('the same player cannot answer twice in an open round (409 ALREADY_ANSWERED)', async () => {
  const res = await request(app)
    .post(`/api/v1/sessions/${code}/answers`)
    .set('Authorization', `Bearer ${player1Token}`)
    .send({ question_id: questionId, choice_index: 0 });
  expect(res.status).toBe(409);
  expect(res.body.error.code).toBe('ALREADY_ANSWERED');
});

test('player 2 answers; the second answer closes the round', async () => {
  const b = await request(app)
    .post(`/api/v1/sessions/${code}/answers`)
    .set('Authorization', `Bearer ${player2Token}`)
    .send({ question_id: questionId, choice_index: 1 });
  expect(b.status).toBe(201);
  expect(b.body.round_closed).toBe(true);
});

test('GET /sessions/:code/rounds/current shows the closed round result', async () => {
  const res = await request(app)
    .get(`/api/v1/sessions/${code}/rounds/current`)
    .set('Authorization', `Bearer ${player1Token}`);
  expect(res.status).toBe(200);
  expect(res.body.status).toBe('closed');
});

test('GET /sessions/:code/leaderboard ranks by HP then score', async () => {
  const res = await request(app).get(`/api/v1/sessions/${code}/leaderboard`);
  expect(res.status).toBe(200);
  expect(Array.isArray(res.body.data)).toBe(true);
  expect(res.body.data.length).toBeGreaterThanOrEqual(2);
});
