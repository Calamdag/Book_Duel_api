// Live smoke test (Test Report section 10.2): plays one short game through a running API.
// It reads three settings from the terminal, never from a file, and never prints them:
//   BASE_URL         the API to test, for example https://<name>.onrender.com/api/v1
//   ADMIN_SCHOOL_ID  the first ADMIN (made by scripts/create-admin.js on Render)
//   ADMIN_PASSWORD
//   HUB_API_KEY      the key the Library Hub sends in X-Hub-Key
// Run:  node scripts/live-smoke.js
// Needs Node 18 or newer (built-in fetch). Adds a few test accounts and one finished game.

const BASE = (process.env.BASE_URL || '').replace(/\/$/, '');
const ADMIN_ID = process.env.ADMIN_SCHOOL_ID;
const ADMIN_PW = process.env.ADMIN_PASSWORD;
const HUB_KEY = process.env.HUB_API_KEY;

if (!BASE || !ADMIN_ID || !ADMIN_PW || !HUB_KEY) {
  console.error('Set BASE_URL, ADMIN_SCHOOL_ID, ADMIN_PASSWORD and HUB_API_KEY first.');
  process.exit(2);
}

const PASSWORD = 'Smoke-Test-2026'; // a throw-away password for the test accounts only
const rows = [];

async function call(method, path, { token, hubKey, body } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  if (hubKey) headers['X-Hub-Key'] = hubKey;
  const started = Date.now();
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch (e) { json = null; }
  return { status: res.status, json, ms: Date.now() - started };
}

function check(label, ok, detail) {
  rows.push({ label, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}  ->  ${detail}`);
  if (!ok) {
    console.log('\nStopped at the first failure.');
    process.exit(1);
  }
}

const digits8 = () => String(Math.floor(10000000 + Math.random() * 89999999));

async function register(schoolId, name) {
  return call('POST', '/auth/register', {
    body: { school_id: schoolId, full_name: name, email: `smoke.${schoolId}@example.test`, password: PASSWORD },
  });
}

async function login(schoolId, password) {
  const r = await call('POST', '/auth/login', { body: { school_id: schoolId, password } });
  return { ...r, token: r.json && r.json.token };
}

async function main() {
  console.log(`Live smoke test of ${BASE}\nStarted ${new Date().toISOString()}\n`);

  // 1. /health (the first request after the free plan slept can take a minute)
  let r = await call('GET', '/health');
  check('1  GET /health', r.status === 200 && r.json && r.json.database === 'up',
    `${r.status}, database ${r.json && r.json.database}, first request took ${r.ms} ms`);

  // 2. /game-info
  r = await call('GET', '/game-info');
  check('2  GET /game-info', r.status === 200 && r.json && r.json.slug === 'book-duel',
    `${r.status}, ${r.json && r.json.slug} by ${r.json && r.json.developer}, version ${r.json && r.json.version}`);

  // 3. The admin logs in and promotes a new account to HOST
  const admin = await login(ADMIN_ID, ADMIN_PW);
  check('3a Admin logs in', admin.status === 200 && !!admin.token, `${admin.status}, token received`);

  const hostId = digits8();
  const ann = digits8();
  const bob = digits8();
  const regHost = await register(hostId, 'Smoke Host');
  const regAnn = await register(ann, 'Smoke Ann');
  const regBob = await register(bob, 'Smoke Bob');
  check('3b Register 3 accounts', [regHost, regAnn, regBob].every((x) => x.status === 201 && x.json.user.role === 'PLAYER'),
    `${regHost.status}, ${regAnn.status}, ${regBob.status}, all PLAYER`);

  r = await call('PATCH', `/users/${regHost.json.user.id}/role`, { token: admin.token, body: { role: 'HOST' } });
  check('3c Admin promotes a host', r.status === 200 && r.json.user.role === 'HOST', `${r.status}, role ${r.json && r.json.user && r.json.user.role}`);

  // 4. The host creates a set and a game; two players join
  const host = await login(hostId, PASSWORD);
  check('4a Host logs in', host.status === 200 && !!host.token, `${host.status}`);

  const set = await call('POST', '/question-sets', { token: host.token, body: { title: 'Live Smoke Set', subject: 'Smoke test' } });
  check('4b Host creates a question set', set.status === 201, `${set.status}, set ${set.json && set.json.id}`);

  const q1 = await call('POST', `/question-sets/${set.json.id}/questions`, {
    token: host.token,
    body: { text: 'HTML stands for HyperText Markup Language.', type: 'true_false', choices: ['True', 'False'], correct_index: 0 },
  });
  const q2 = await call('POST', `/question-sets/${set.json.id}/questions`, {
    token: host.token,
    body: { text: 'Which HTTP method reads data?', type: 'multiple_choice', choices: ['POST', 'GET', 'DELETE'], correct_index: 1 },
  });
  check('4c Host adds 2 questions', q1.status === 201 && q2.status === 201, `${q1.status}, ${q2.status}`);

  const game = await call('POST', '/sessions', { token: host.token, body: { question_set_id: set.json.id } });
  check('4d Host starts a game', game.status === 201 && game.json.status === 'waiting', `${game.status}, code ${game.json && game.json.code}, ${game.json && game.json.status}`);
  const code = game.json.code;

  const annLogin = await login(ann, PASSWORD);
  const bobLogin = await login(bob, PASSWORD);
  const joinAnn = await call('POST', `/sessions/${code}/players`, { token: annLogin.token, body: { nickname: 'Ann' } });
  const joinBob = await call('POST', `/sessions/${code}/players`, { token: bobLogin.token, body: { nickname: 'Bob' } });
  check('4e Two players join', joinAnn.status === 201 && joinBob.status === 201, `${joinAnn.status}, ${joinBob.status}`);

  // 5. Play to the end: round 1 Ann right and Bob wrong, round 2 both right
  r = await call('POST', `/sessions/${code}/rounds`, { token: host.token });
  check('5a Round 1 starts', r.status === 201 && r.json.round_no === 1, `${r.status}, round ${r.json && r.json.round_no}`);
  let qid = r.json.question.id;
  const a1 = await call('POST', `/sessions/${code}/answers`, { token: annLogin.token, body: { question_id: qid, choice_index: 0 } });
  const b1 = await call('POST', `/sessions/${code}/answers`, { token: bobLogin.token, body: { question_id: qid, choice_index: 1 } });
  check('5b Round 1 answers', a1.status === 201 && b1.status === 201 && b1.json.round_closed === true,
    `${a1.status}, ${b1.status}, round closed ${b1.json && b1.json.round_closed}`);

  r = await call('POST', `/sessions/${code}/rounds`, { token: host.token });
  check('5c Round 2 starts', r.status === 201 && r.json.round_no === 2, `${r.status}, round ${r.json && r.json.round_no}`);
  qid = r.json.question.id;
  const a2 = await call('POST', `/sessions/${code}/answers`, { token: annLogin.token, body: { question_id: qid, choice_index: 1 } });
  const b2 = await call('POST', `/sessions/${code}/answers`, { token: bobLogin.token, body: { question_id: qid, choice_index: 1 } });
  check('5d Round 2 answers', a2.status === 201 && b2.status === 201 && b2.json.round_closed === true,
    `${a2.status}, ${b2.status}, round closed ${b2.json && b2.json.round_closed}`);

  r = await call('GET', `/sessions/${code}`);
  check('5e The game has ended by itself', r.status === 200 && r.json.status === 'ended', `${r.status}, status ${r.json && r.json.status}, reason ${r.json && r.json.end_reason}`);

  r = await call('GET', `/sessions/${code}/leaderboard`);
  const top = r.json && r.json.data && r.json.data[0];
  check('5f Points are awarded', r.status === 200 && top && top.nickname === 'Ann' && top.score === 200,
    `${r.status}, first ${top && top.nickname} with ${top && top.score} points`);

  // 6. /results with the Hub key lists the game with ranks
  r = await call('GET', '/results', { hubKey: HUB_KEY });
  const played = r.json && r.json.results && r.json.results.find((g) => g.session_code === String(code));
  const ranks = played ? played.players.map((p) => `${p.nickname} rank ${p.rank}`).join(', ') : 'game not found';
  check('6  GET /results with the Hub key', r.status === 200 && !!played && played.players.some((p) => p.nickname === 'Ann' && p.rank === 1),
    `${r.status}, game ${code}: ${ranks}`);

  console.log(`\nAll ${rows.length} checks passed against ${BASE} (game code ${code}).`);
}

main().catch((error) => {
  console.error('The smoke test could not run:', error.message);
  process.exit(1);
});
