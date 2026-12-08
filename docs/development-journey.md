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

- Dates worked: Dec 5 to Dec 8, 2026 · Time spent: 24 hours
- Goal: turn question sets into a real question bank: a paged, searchable list, a cover picture, and the questions and choices inside a set.
- What I built: a paged list (GET /question-sets with page, limit, q, sort and order); PUT /question-sets/:id/cover; the Question and Choice models; question.repository, question.service, question.validator, question.controller and question.routes for GET, POST, PATCH and DELETE under /question-sets/:id/questions; GET /question-sets/:id?include=questions; migrations for cover_path and for ON DELETE CASCADE; a Postman folder "Question bank" with 42 requests (the whole collection is now 94 requests).
- Evidence: pull request https://github.com/Calamdag/Book_Duel_api/pull/7 · commits 3b27d07 (serve the uploads folder), 7586860 (Question and Choice models), b9b93fb (cover upload cases in the collection). The check on my computer passes lines A to I (94 requests, 183 tests, 0 failed).
- Problem I hit: my data dictionary says that deleting a set deletes its questions, but my first migrations never added ON DELETE CASCADE, so deleting a set that had questions would have failed with a 409. A second problem: my Postman request that downloads the saved cover picture failed in newman with "request url is empty", because I had given it only a raw URL made from a variable, and newman builds the URL from its host and path parts.
- How I solved it: I wrote a migration that drops and re-adds the two foreign keys with ON DELETE CASCADE, and I tested the delete from the service before writing the endpoints. For the download request I added a host part to the URL, as my other requests have, and the run passed.
- Decision I made and why: for the cover upload I check "is this your set, and has a game used it" BEFORE the file is saved, with a small middleware in front of the upload. Otherwise a stranger's rejected upload would still leave a picture file on the disk. The cost is one extra database lookup per upload. I also send the right answer as one correct_index next to a list of choice texts, so a question can never have two correct choices; the cost is that a question's type and choices cannot be edited, only deleted and added again.
- Changes to my design set: question_sets has a new column cover_path; the foreign keys of questions and choices now cascade; the endpoint table gained the nested question routes and the cover endpoint, and the questions use the module's nested routes because the Hub Contract Rule 3 handout was not available to me or to two classmates I asked. I will follow its shape if it turns up.
- What I would explain to a classmate: the N+1 problem. If I load a set and then ask for each question's choices one at a time, one set with 50 questions costs 51 queries. With include, Sequelize joins the set, its questions and their choices and sends ONE query, so it stays fast however many questions there are.
## M3 · Gameplay

## M4 · Automated tests and server preparation

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report