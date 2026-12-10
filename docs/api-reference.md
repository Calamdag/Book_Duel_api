# API reference: Book Duel API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`. Base URL: `/api/v1`. Try every endpoint in Swagger UI at `/api/v1/docs/`.

Every error answers `{ "error": { "code": "...", "message": "..." } }`. "Login" means the header `Authorization: Bearer <token>`.

## Hub Contract

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/health` | Is the API up, and can it reach the database? | nothing | 200, 503 |
| GET | `/game-info` | What the Hub shows about this game | nothing | 200 |
| GET | `/results` | Finished games, every player, and the podium (rule 7) | X-Hub-Key | 200, 400, 401 |

## Accounts

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/auth/register` | Create a PLAYER account | nothing | 201, 400, 409 |
| POST | `/auth/login` | School ID and password in, a token out | nothing | 200, 400, 401 |
| GET | `/auth/me` | The account of the token | login | 200, 401 |

## Users

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/users` | List every account (ADMIN only) | login | 200, 401, 403 |
| PATCH | `/users/{id}` | Change an account's role to PLAYER, HOST or ADMIN (ADMIN only) | login | 200, 400, 401, 403, 404, 409 |

## Question sets

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets` | List the host's own sets (an admin sees all), paged and searchable | login | 200, 400, 401, 403 |
| POST | `/question-sets` | Create a question set | login | 201, 400, 401, 403 |
| GET | `/question-sets/{id}` | Read one set. ?include=questions adds its questions and choices | login | 200, 401, 403, 404 |
| PATCH | `/question-sets/{id}` | Change title, description, subject or grade_level (owner only) | login | 200, 400, 401, 403, 404, 409 |
| DELETE | `/question-sets/{id}` | Delete a set together with its questions (owner only) | login | 204, 401, 403, 404, 409 |
| PUT | `/question-sets/{id}/cover` | Upload a cover picture: form field cover, PNG or JPEG, at most 1 MB | login | 200, 400, 401, 403, 404, 409, 413 |

## Questions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets/{id}/questions` | List the set's questions in order, with the correct answer (owner only) | login | 200, 401, 403, 404 |
| POST | `/question-sets/{id}/questions` | Add a question: text, type, optional time_limit_sec, choices and correct_index | login | 201, 400, 401, 403, 404, 409 |
| GET | `/question-sets/{id}/questions/{questionId}` | Read one question (owner only) | login | 200, 401, 403, 404 |
| PATCH | `/question-sets/{id}/questions/{questionId}` | Change text or time_limit_sec (type and choices cannot change) | login | 200, 400, 401, 403, 404, 409 |
| DELETE | `/question-sets/{id}/questions/{questionId}` | Delete a question; the later questions move up one place | login | 204, 401, 403, 404, 409 |

## Sessions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/sessions` | Start a game from a question set. The server makes the six-digit join code | login | 201, 400, 401, 403, 404 |
| GET | `/sessions/{code}` | Read a game by its code (the host is not shown) | nothing | 200, 400, 404 |
| PATCH | `/sessions/{code}` | Change the status to playing or ended (the game's host or ADMIN) | login | 200, 400, 401, 403, 404, 409 |

## Players

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/sessions/{code}/players` | Nicknames, HP and score of the players in a game | nothing | 200, 404 |
| POST | `/sessions/{code}/players` | Join a game, or rejoin it and get the same seat back | login | 200, 201, 400, 401, 404, 409 |

## Rounds

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/sessions/{code}/rounds` | Start the next round: the server takes the next question and sets the deadline | login | 201, 400, 401, 403, 404, 409 |
| GET | `/sessions/{code}/rounds/current` | The open question (never the correct answer) with seconds_left, or the result of the last closed round. A player sees only their own result; the host sees every player's.
 | login | 200, 401, 403, 404 |

## Answers

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/sessions/{code}/answers` | Answer the open round with question_id and choice_index (0 to 3). The server never says whether it was right. | login | 201, 400, 401, 403, 404, 409 |

## Leaderboard

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/sessions/{code}/leaderboard` | Players ranked by HP then score. Tied players share a rank (1, 2, 2, 4). Nicknames only | nothing | 200, 404 |

