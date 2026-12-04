# Development journey: Book Duel API

Student: Dave Mikael Calamdag · Section: 3-1 · Group: Team 1

One entry per milestone, written the week you did it. Newest at the bottom.

AI tools: I used Claude to guide me step by step through the setup and to explain error messages. I run every command myself and I must be able to explain every line I submit.

## M1 · Accounts, passwords and tokens
- Dates worked: Dec 2 to Dec 4, 2026 · Time spent: 16 hours
- Goal: replace the X-Demo-User stand-in with real accounts: register, log in with a bcrypt password, and send a signed token.
- What I built: migration add-password-to-users and two seeders (demo passwords, a demo admin 2099-0900); src/validators/auth.validator.js; src/services/auth.service.js and user.service.js; auth.controller.js, user.controller.js and user-json.js; auth.routes.js and user.routes.js. Endpoints: POST /auth/register, POST /auth/login, GET /auth/me, GET /users and PATCH /users/:id/role. Constraint map answers 409 for a taken school ID or email.
- Evidence: pull request https://github.com/Calamdag/Book_Duel_api/pull/6 · commits 99b26d7 (migration), e518191 (service), 3cf2635 (Postman collection). The check on my computer passes lines A to I (52 requests, 106 tests, 0 failed).
- Problem I hit: I first wrote the school_id rule as NNNN-NNNN, copied from my seeded demo accounts, but a real student number is 8 digits with no dash. I also took the full_name and email limits from the model (100 and 255) instead of from the migration (80 and 120), so a long value would have passed validation and then broken in the database with a 500. A second problem: after the kit install every Week 11 Postman request answered 401, because the new current-user.js no longer accepts X-Demo-User.
- How I solved it: I read my create-users migration and made the rule accept both an 8-digit student number and the demo shape, with the real column lengths (commit 809bc09). For Postman I added a "Log in" folder that saves one token per demo account and changed every request to send Authorization: Bearer with the right token (commit 3cf2635).
- Decision I made and why: I let the database's UNIQUE constraints (users_school_id_key and users_email_key) decide whether a school ID or email is taken, and mapped them to 409 in constraint-map.js, instead of looking the account up first. Two requests arriving at the same moment could both pass a look-up, but only one can pass the constraint. The cost is that the 409 mapping depends on the constraint names in my migration: if they change, the answer silently becomes the generic CONFLICT.
- Changes to my design set: users has a new column password_hash (60 characters, nullable); one demo admin (2099-0900) was added to the seed data; the endpoint table in the README now lists /auth/* and /users/*; no new tables.
- What I would explain to a classmate: bcrypt adds a random salt and is slow on purpose, so the same password gives a different hash every time and guessing passwords is expensive. Only the hash is stored, and it is never sent back. That is also why a wrong password and an unknown school ID get the same 401: nobody can use the login to find out which accounts exist.

Note before M1: I found that one commit on main had been made with the GitHub web editor, which the check does not allow. I removed it from main with a forced push, made the same README change again with Git on my computer (commit 7035b4c), and merged it with a pull request.

## M2 · The question bank

## M3 · Gameplay

## M4 · Automated tests and server preparation

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report