# SE2 handoff: building the Book Duel frontend

## Connection

| Item | Value |
|---|---|
| Base URL (production) | Your live Render address plus `/api/v1` |
| Base URL (local) | http://localhost:3001/api/v1 |
| Contract | Hub Contract v1.3; Swagger UI at `/api/v1/docs/`, `src/docs/openapi.yaml` |
| CORS | Add your frontend origin to `CORS_ORIGINS` (comma-separated) on Render; unlisted origins are refused |
| Login | Send `POST /auth/login` with `school_id` and `password`, store the `token`, and send `Authorization: Bearer <token>` on every protected request. On 401, clear the stored token and show the login screen again. |
| First request | The free Render service sleeps after inactivity; the first request after a pause is a slow cold start (up to ~2 minutes). Retry once or show a loading state. |

## Screens and the endpoints they use

| Screen | Endpoints |
|---|---|
| Register / Login | `POST /auth/register`, `POST /auth/login` |
| My account | `GET /auth/me` |
| Question sets (host) | `POST /question-sets`, `GET /question-sets`, `GET /question-sets/:id?include=questions`, `PUT /question-sets/:id/cover`, `PATCH /question-sets/:id`, `DELETE /question-sets/:id` |
| Questions (host) | `POST /question-sets/:id/questions`, `PATCH /question-sets/:id/questions/:questionId`, `DELETE /question-sets/:id/questions/:questionId` |
| Create / start game (host) | `POST /sessions`, `GET /sessions/:code` |
| Join game (player) | `POST /sessions/:code/players`, `GET /sessions/:code/players` |
| Play rounds | `POST /sessions/:code/rounds`, `GET /sessions/:code/rounds/current`, `POST /sessions/:code/answers` |
| Leaderboard | `GET /sessions/:code/leaderboard` |
| End game (host) | `PATCH /sessions/:code` with `status: ended` |
| Results (Hub) | `GET /api/v1/results` with `X-Hub-Key` |

## Known limits and the SE2 backlog

1. The server has no round timer; a round whose deadline passes is closed lazily on the next request that touches the game, so results may appear slightly late.
2. On the free Render plan, the service sleeps after inactivity and the first request is slow.
3. There is no password reset flow yet; account recovery must go through an admin.
4. A question's type and choices cannot be edited after creation; they must be deleted and re-created.
