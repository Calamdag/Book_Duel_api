# User guide: Book Duel API

How each kind of user works with the API. Base URL: http://localhost:3001/api/v1 locally, or your live Render address plus `/api/v1`. Every endpoint can be tried in Swagger UI at `/api/v1/docs/`.

## Players

1. Create an account with `POST /auth/register` using `school_id`, `full_name`, `email` and `password` (at least 8 characters, with a letter and a number). You are always registered as a `PLAYER`.
2. Log in with `POST /auth/login` using `school_id` and `password`. Keep the `token` and send it on every request: `Authorization: Bearer <token>`.
3. Join a game with `POST /sessions/:code/players` and a `nickname`. If you rejoin with the same account, you get the same seat back — no duplicate seat is created.
4. Play by answering each open round with `POST /sessions/:code/answers`, sending `question_id` and `choice_index` (0 to 3). The server never tells you whether an answer was right; it applies points and HP after the round closes.
5. Check your standing with `GET /sessions/:code/leaderboard`, which ranks players by HP then score.

A player has completed the game when they submitted an answer for every non-voided round of the session. A player who was eliminated or left before answering every round has `completed = false`.

## Hosts

1. Prepare the content of a game by creating a question set with `POST /question-sets` and adding questions with `POST /question-sets/:id/questions`.
2. Start a game with `POST /sessions` using the question set id. The server generates a six-digit join code; show it to your players.
3. Run the game to the end: start rounds with `POST /sessions/:code/rounds`, let players answer, close rounds when everyone has answered or the deadline passes, and finally end the session with `PATCH /sessions/:code` setting `status` to `ended`.

## Admins

Manage accounts and roles with `GET /users` (list all accounts) and `PATCH /users/:id/role` (change a role to PLAYER, HOST or ADMIN). The first admin on a new server is created by `scripts/create-admin.js` from `ADMIN_SCHOOL_ID` and `ADMIN_PASSWORD` during `start:render`, and does nothing if an admin already exists.

## The Library Game Hub

`GET /api/v1/results` with the `X-Hub-Key` header lists every finished game, with each game's `session_code`, `ended_at`, players (`school_id`, `nickname`, `score`, `completed`) and the `podium`. Use `?since=` to get only games that ended after a given date and time.

## When something goes wrong

Every error answers `{ "error": { "code": "...", "message": "..." } }`. Common codes: `VALIDATION_FAILED` (400, bad input), `SCHOOL_ID_TAKEN` / `EMAIL_TAKEN` (409, duplicate account), `INVALID_CREDENTIALS` (401, wrong password or unknown school ID), `AUTH_REQUIRED` / `INVALID_TOKEN` (401, missing or bad token), `FORBIDDEN` (403, not allowed), `SESSION_NOT_FOUND` (404), `SESSION_ENDED` / `SESSION_FULL` / `NICKNAME_TAKEN` (409 on join), `ROUND_IN_PROGRESS` / `NO_QUESTIONS_LEFT` (409 on starting a round), `ALREADY_ANSWERED` / `ROUND_CLOSED` (409 on answering).
