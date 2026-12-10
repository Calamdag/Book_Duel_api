# Changelog

All notable changes, newest first.

## [1.0.0] (Weeks 15 to 16): SE1 final release
- OpenAPI 3 document and Swagger UI at /api/v1/docs/ (28 operations)
- Data dictionary and API reference generated from the database and OpenAPI file
- Five portfolio documents and six diagrams complete
- Jest tests: 38 tests, 76.71% line coverage
- Postman collection: 121 requests, 0 failed, plays a game to the end
- All automatic check lines A to O green

## [0.4.0] (Week 14): Automated tests and server preparation
- Jest unit tests (jest.mock) and HTTP tests (supertest)
- CORS restricted to CORS_ORIGINS, helmet added, trust proxy for Render
- start:render script migrates, creates admin, starts server
- DATABASE_URL support for Render, test database naming

## [0.3.0] (Week 13): Question bank and gameplay
- Paginated, searchable question sets with cover picture upload
- Gameplay: start sessions, players join/rejoin, start rounds, answer, server applies damage and scoring
- Leaderboard and /results show finished games with podium
- Postman collection with 121 requests

## [0.2.0] (Week 12): Accounts, passwords and tokens
- Register, login with bcrypt, JWT tokens, GET /auth/me
- Role forced to PLAYER on registration
- X-Demo-User replaced by real authentication

## [0.1.0] (Weeks 10 to 11): Foundation
- CRUD for question sets, questions, choices
- Central error handling, validation, constraint mapping
- Health and game-info Hub Contract endpoints
- Seed data with a finished game
