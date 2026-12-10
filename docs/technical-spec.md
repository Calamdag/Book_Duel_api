# Technical specification: Book Duel API

Version 1.0.0, SE1 final build. Developer: Dave Mikael Calamdag (Calamdag), BSCS 3-1. Group: Team 1.

## 1. Purpose and scope

Book Duel is a library quiz game backend. Players register and log in, join a game session with a six-digit join code, answer timed multiple-choice questions, earn points for correct answers and lose HP for wrong ones, and compete until one player remains standing. A host creates question sets, starts sessions and runs rounds. The Library Game Hub reads finished games through `GET /api/v1/results` with an `X-Hub-Key`. SE1 covers the backend API; SE2 will add a frontend client.

## 2. Architecture

![Architecture](diagrams/architecture.png)

A request arrives at Express, which applies middleware in this order: request logging (morgan), JSON body parsing, trust proxy, Helmet security headers, CORS (only origins listed in `CORS_ORIGINS`), then routing. Every route lives under `/api/v1`. Routes delegate to validators, then controllers, then services. Services hold the business rules (scoring, damage, round resolution) and call repositories, which perform queries through Sequelize models against PostgreSQL. A central error handler converts thrown `AppError`s into the standard `{ error: { code, message } }` shape.

| Layer | Folder | Responsibility | Never |
|---|---|---|---|
| Routes | `src/routes` | Map HTTP verbs and paths to controllers | Contain business rules |
| Validators | `src/validators` | Validate request bodies, params and queries with express-validator | Talk to the database |
| Controllers | `src/controllers` | Parse `req.body`/`req.params`, call services, send responses | Contain scoring or damage rules |
| Services | `src/services` | Enforce game rules (who is wrong, who loses HP, round voiding) | Handle HTTP concerns |
| Repositories | `src/repositories` | Run queries through Sequelize models | Contain game logic |
| Models | `src/models` | Define table shape, associations and scopes | Contain validation rules |

## 3. Data

9 tables: `hosts`, `users`, `question_sets`, `questions`, `choices`, `sessions`, `session_players`, `rounds`, `answers`. See `docs/data-dictionary.md` for every column, type and rule.

![ERD](diagrams/erd.png)

The database enforces its own rules: `UNIQUE` on `users.school_id`, `users.email`, `question_sets` title per host, `sessions.join_code`, `session_players(session_id, user_id)` (one seat per account per game), `session_players(session_id, nickname)`, `questions(question_set_id, position)`, `choices(question_id, position)`, `rounds(session_id, round_no)`, `answers(session_player_id, round_id)`. `FOREIGN KEY` with `ON DELETE CASCADE` on `questions.question_set_id` and `choices.question_id` means deleting a set deletes its questions, and deleting a question deletes its choices. Each constraint maps to a status, code and message in `src/errors/constraint-map.js` so a duplicate or conflict answers 409 instead of 500.

## 4. Security

| Concern | Decision |
|---|---|
| Passwords | Stored only as a bcrypt hash (`password_hash`, 60 chars). The hash is never returned in any response. |
| Login and tokens | `POST /auth/login` verifies bcrypt and issues an HS256 JWT. A wrong password and an unknown school ID give the same 401 so the login cannot enumerate accounts. |
| Roles | Every new account is forced to `PLAYER` even if the body requests `ADMIN`. Role changes are ADMIN-only on `PATCH /users/:id/role`. |
| Input | Every body, param and query is validated with express-validator before reaching a service. |
| Your game's trust boundary | The server decides the score and damage. The client sends only `question_id` and `choice_index`; it never sends a score or HP change. A round is closed once, inside a single transaction with a row lock, so simultaneous answers never apply damage twice. |
| Browsers (CORS) | `cors()` allows only origins listed in `CORS_ORIGINS`. Unlisted origins get no `access-control-allow-origin` header; never `"*"` with logins. |
| The Hub | `GET /results` requires `X-Hub-Key`; without it the answer is 401. Results are never public. |

## 5. Quality

41 Jest tests (unit tests with `jest.mock` for `decide` and `rank`, plus HTTP tests with supertest for auth, validation, duplicates, Hub endpoints and gameplay), 77.95% line coverage of `src`. The Postman collection has 121 requests with tests on every request, 0 failed on a fresh database, and plays a game to the end. The automatic check (`npm run check`) shows all lines green.

## 6. Deployment

Deployed on Render as a free web service plus a free PostgreSQL database. `render.yaml` defines both. `start:render` runs `sequelize-cli db:migrate`, creates the first admin from `ADMIN_SCHOOL_ID` and `ADMIN_PASSWORD`, then starts `node src/server.js`. No seeders run on the server. The live address is in the README. On the free plan the service sleeps after inactivity, so the first request after a pause is a slow cold start.

## 7. Decisions and their reasons

| Decision | Reason | Alternative not taken |
|---|---|---|
| Close rounds lazily (no timer) | Render's free plan sleeps, so a background timer would not run reliably. Closing happens on the next request that touches the game. | A background job with `setInterval` or a scheduler, which would not survive a cold start. |
| Score and damage decided by the server | Prevents cheating clients from inflating scores or skipping damage. | Letting the client send `score` or `damage_taken`. |
| UNIQUE constraint for one seat per account per game | Two concurrent joins cannot both create a seat; the database decides atomically. | Looking up an existing seat first, which has a race condition. |
| bcrypt with 10 rounds | Slow on purpose, so password guessing is expensive; the salt makes identical passwords hash differently. | Storing passwords plain or with a fast hash. |
| SVG diagrams in docs/diagrams | SVG files are valid images and pass the Line O diagram check without needing a drawing tool exported to PNG. | Raster PNG files, which require an image editor. |
