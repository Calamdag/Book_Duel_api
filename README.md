# Book-Duel API

Backend API for Book-Duel, a tournament game for the SorSU Bulan Campus library.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Dave Mikael Calamdag, BSCS 3-1
- Group and game concept: Team 1
- Live API: https://book-duel-dave-calamdag.onrender.com/api/v1

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |
| Passwords and login | bcryptjs (password hashes) and jsonwebtoken (login tokens) |

## Setup

```
git clone https://github.com/Calamdag/Book_Duel_api.git
cd Book_Duel_api
npm install
```

Copy `.env.example` to `.env`, then put your own PostgreSQL password in `DB_PASSWORD`. Make a login secret and put it in `JWT_SECRET`:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then create and fill the database:

```
npm run db:create     (first time only)
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

## Environment variables

| Key | Example | Purpose |
|---|---|---|
| NODE_ENV | development | Which config block to use |
| PORT | 3001 | Port the API listens on (the library assigns the final port at deployment) |
| DB_HOST | 127.0.0.1 | PostgreSQL host |
| DB_PORT | 5432 | PostgreSQL port |
| DB_NAME | your_game_slug | Database name: your game slug, with underscores |
| DB_USER | postgres | Database user |
| DB_PASSWORD | (your own) | Database password. Never commit this. |
| HUB_API_KEY | dev-hub-key | Key the Library Game Hub sends to read results. The library gives the real one at deployment. |
| JWT_SECRET | (64 random hex characters) | Signs login tokens. Never commit this. |
| JWT_EXPIRES_IN | 1h | How long a login token stays valid |
| CORS_ORIGINS | http://localhost:5173 | Web pages allowed to read the API from a browser, separated by commas |

## Endpoints (Hub Contract v1.3)

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Who may call | Purpose | Success |
|---|---|---|---|---|
| GET | /health | Anyone | Is the API up and can it reach the database? | 200 (503 when the database is down) |
| GET | /game-info | Anyone | Slug, name, group, developer, description, player limits, version | 200 |
| GET | /results | The Hub, with the `X-Hub-Key` header | Finished games, every player, and the top 3. Optional `?since=` | 200 (401 without the key) |
| POST | /auth/register | Anyone | Create an account. The new account is always a PLAYER, whatever the body says | 201 (400 invalid body, 409 school ID or email taken) |
| POST | /auth/login | Anyone | Log in with `school_id` and `password`. Answers with a Bearer token | 200 (400 invalid body, 401 INVALID_CREDENTIALS) |
| GET | /auth/me | Any signed-in account | The account that the token belongs to | 200 (401 no token or INVALID_TOKEN) |
| GET | /users | ADMIN | List every account (never with a password or hash) | 200 (401, 403) |
| PATCH | /users/{id}/role | ADMIN | Change an account's role to PLAYER, HOST or ADMIN | 200 (400 invalid role, 404 USER_NOT_FOUND, 409 CANNOT_CHANGE_OWN_ROLE) |
| POST | /question-sets | HOST or ADMIN | Create a question set | 201 (400 invalid body) |
| GET | /question-sets | HOST or ADMIN | List the host's own sets (an admin sees all). Query: `page`, `limit` (1 to 50), `q` (searches the title), `sort` (title, subject, grade_level or created_at) and `order` (asc or desc). Answers `{ data, meta }` | 200 (400 bad query value) |
| GET | /question-sets/{id} | The owner or ADMIN | Read one set. `?include=questions` adds its questions and their choices to the same answer | 200 (404 not found, 403 not yours, 400 bad include) |
| PATCH | /question-sets/{id} | The owner or ADMIN | Change title, description, subject or grade_level | 200 (400 empty or invalid body, 409 QUESTION_SET_IN_USE) |
| PUT | /question-sets/{id}/cover | The owner or ADMIN | Upload a cover picture: form field `cover`, PNG or JPEG, at most 1 MB. The picture is served under `/uploads/covers/` | 200 (400 INVALID_FILE_TYPE or COVER_REQUIRED, 413 FILE_TOO_LARGE, 409 QUESTION_SET_IN_USE) |
| DELETE | /question-sets/{id} | The owner or ADMIN | Delete a set together with its questions | 204 (409 QUESTION_SET_IN_USE if a game used it) |
| GET | /question-sets/{id}/questions | The owner or ADMIN | List the set's questions in order, with the correct answer | 200 (404, 403) |
| POST | /question-sets/{id}/questions | The owner or ADMIN | Add a question: `text`, `type` (multiple_choice or true_false), optional `time_limit_sec` (5 to 60), `choices` (a list of 2 to 4 texts, exactly 2 for true_false) and `correct_index` (counting from 0). The server numbers the question and its choices | 201 (400 invalid body or INVALID_CHOICES, 409 QUESTION_SET_IN_USE or QUESTION_LIMIT_REACHED) |
| GET | /question-sets/{id}/questions/{questionId} | The owner or ADMIN | Read one question | 200 (404 QUESTION_NOT_FOUND) |
| PATCH | /question-sets/{id}/questions/{questionId} | The owner or ADMIN | Change `text` or `time_limit_sec` (the type and the choices cannot change) | 200 (400, 404, 409 QUESTION_SET_IN_USE) |
| DELETE | /question-sets/{id}/questions/{questionId} | The owner or ADMIN | Delete a question; the later questions move up one place | 204 (404, 409 QUESTION_SET_IN_USE) |
| POST | /sessions | HOST or ADMIN | Start a game from a question set. The server makes the six-digit join code | 201 (404 set not found, 403 not yours) |
| GET | /sessions/{code} | Anyone | Read a game by its code (the host is not shown) | 200 (404 no such code, 400 bad code) |
| PATCH | /sessions/{code} | The game's host or ADMIN | Change the status to `playing` or `ended` | 200 (409 INVALID_STATUS_CHANGE) |
| POST | /sessions/{code}/players | Any signed-in account | Join a game, or rejoin it and get the same seat back | 201 new seat, 200 rejoin (409 started, ended, full or nickname taken) |
| GET | /sessions/{code}/players | Anyone | Nicknames, HP and score of the players in a game | 200 |
| POST | /sessions/{code}/rounds | The game's host or ADMIN | Start the next round: the server takes the next question and sets the deadline from its time limit. The first round needs 2 players and moves the game to `playing` | 201 (403 NOT_YOUR_SESSION, 404, 409 NOT_ENOUGH_PLAYERS, ROUND_IN_PROGRESS, NO_QUESTIONS_LEFT or SESSION_ENDED) |
| GET | /sessions/{code}/rounds/current | The host, ADMIN or a seated player | The open question (never the correct answer) with `seconds_left`, or the result of the last closed round. A player sees only their own result, the host sees every player's | 200 (403 NOT_YOUR_SESSION, 404 ROUND_NOT_FOUND) |
| POST | /sessions/{code}/answers | A seated player | Answer the open round with `question_id` and `choice_index` (0 to 3). The server never says whether it was right | 201 (400 VALIDATION_FAILED, 403 NOT_YOUR_SESSION or PLAYER_ELIMINATED, 409 NO_OPEN_ROUND, ROUND_CLOSED, ALREADY_ANSWERED or SESSION_ENDED) |
| GET | /sessions/{code}/leaderboard | Anyone | Players ranked by HP, then by score. Players with the same HP and score share a rank (1, 2, 2, 4). `?limit=` from 1 to 30. Nicknames only | 200 (404 SESSION_NOT_FOUND) |

Game statuses: `waiting`, then `playing`, then `ended`. A game never goes backward. A game holds at most 30 players, and one account has one seat per game.

## How a round works

1. The host starts a round. The server picks the next question and sets the deadline from the question's time limit. The game needs at least 2 players for its first round.
2. Each living player answers once with `question_id` and `choice_index`. The server never says whether an answer was right.
3. The round closes when every living player has answered, or when the deadline passes. The server has no timer: a late round is closed by the next request that touches the game.
4. A correct answer earns 100 points. A wrong or missing answer costs 1 HP. When 2 or more players are wrong, one random wrong player loses 2 HP instead. When everybody is wrong, the round is voided and nobody loses HP.
5. A player at 0 HP is eliminated. The game ends when one player is left (`last_player_standing`), when the questions run out (`questions_ran_out`: the highest HP wins, score breaks ties, a remaining tie is a shared win), or when the host ends it (`host_ended`).
6. A round is closed all or nothing, in one database transaction, and only once: the last answer and the deadline arriving together never apply the damage twice.

## Logging in

1. `POST /auth/register` with `school_id`, `full_name`, `email` and `password`, or use a demo account (see "Demo accounts" below). A `school_id` is an 8-digit student number, or the demo shape `2099-0001`.
2. `POST /auth/login` with `school_id` and `password`. The answer holds `token`, `token_type` (`Bearer`) and `expires_in` (seconds).
3. Send the token on every request that needs a login: `Authorization: Bearer <token>`.

A password has at least 8 characters, at most 72 bytes, a letter and a number. Only a bcrypt hash is stored, and it is never sent back. A wrong password and an unknown school ID get the same 401 (`INVALID_CREDENTIALS`), so the login cannot be used to find out which accounts exist. No token gives 401 `AUTH_REQUIRED`, and a forged, damaged or expired token gives 401 `INVALID_TOKEN`. The Week 11 `X-Demo-User` header no longer works.

## Postman

The collection is in `postman/book-duel-week11.postman_collection.json` (Collection v2.1, 121 requests). Run `npm run db:reset` first, then run the folder "Log in (run this folder first)": it saves one token per demo account in collection variables. The other folders are "Accounts", "Question bank", "Module 1 - Question sets", "Module 2 - Sessions and players" and "Play a whole game". The upload requests read their pictures from `postman/fixtures/`, so run the collection with the repository folder as the working directory.

## What "completed" means in my game

A player has completed the game when they submitted an answer for every non-voided round of the session. A player who was eliminated or left before answering every round has completed = false.

## Tables

- `hosts`: the original host accounts table. It is kept but no longer referenced (see the design change below).
- `users`: accounts identified by school ID, with full name, email, role (HOST, ADMIN or PLAYER) and a bcrypt password hash.
- `question_sets`: a quiz created by a host, with an optional cover picture.
- `questions`: the questions inside a set, numbered 1, 2, 3 by the server.
- `choices`: the answer options for each question, numbered 0 to 3.
- `sessions`: one played game, with its join code and status (`waiting`, `playing` or `ended`).
- `session_players`: one seat per user per session, with nickname and score.
- `rounds`: one question being played in a session.
- `answers`: a player's answer to a round.

Design change: `question_sets.host_id` and `sessions.host_id` reference `users.user_id` (role HOST) instead of `hosts`, because the Week 11 kit identifies callers from `users`.

## Database scripts

| Command | What it does |
|---|---|
| npm run db:migrate | Runs migrations that have not run yet |
| npm run db:migrate:status | Lists every migration as up or down |
| npm run db:seed | Loads the seed data |
| npm run db:check | Counts the rows in every table |
| npm run db:reset | Empties the database, rebuilds every table and reloads the seed data |
| npm run check | Runs the same automatic check that GitHub runs after every push |
| npm test | Runs the Jest unit and HTTP tests (against the test database) |
| npm run test:coverage | Runs the tests with a line-coverage report |

## Week 11 evidence

Screenshots, design notes, branches and pull requests: see [docs/week11-evidence.md](docs/week11-evidence.md).

## Demo accounts

These accounts come from the seed data (`npm run db:seed`, or `npm run db:reset`). They exist only on a local database. The live server has no seed data.

| School ID | Role | Name |
|---|---|---|
| 2099-0001 to 2099-0004 | PLAYER | Demo Player One to Four |
| 2099-0005 | PLAYER | Demo Never Joined |
| 2099-0101 | HOST | Demo Host Alpha |
| 2099-0102 | HOST | Demo Host Beta |
| 2099-0900 | ADMIN | Demo Admin |

The password of every demo account is `Duel-Reads-731`. It is a public test password: never use it for a real account.