# Week 11 Evidence: CRUD Modules

Student: Dave Mikael Calamdag, BSCS 3-1, Team 1 (individual project)
Course: CS 3-1 , Week 11

## Modules

- Module 1: /api/v1/question-sets (POST, GET list, GET one, PATCH, DELETE)
- Module 2: /api/v1/sessions (POST, GET one, PATCH) and /api/v1/sessions/:code/players (POST join or rejoin, GET list)
- The full endpoint list with "Who may call" is in README.md.
- Postman collection: postman/book-duel-week11.postman_collection.json (28 requests, 56 assertions, 0 failed).

## Design notes

- Players table change: I added a users table (school_id, full_name, email, role HOST, ADMIN or PLAYER). session_players now has user_id with UNIQUE(session_id, user_id), and question_sets.host_id and sessions.host_id reference users.
- The old hosts table is still in the database but is not used.
- Session statuses: waiting, playing, ended (end_reason host_ended). The join code is six digits, made by the server.

## Branches and pull requests

- The repository had no develop branch, so I created develop from main.
- Pull request 1: feature/question-sets into develop (merged).
- Pull request 2: feature/sessions-and-players into develop (merged).
- Pull request 3: develop into main (merged), so the default branch holds both modules.
- This is an individual project, so I merged my own pull requests. All checks passed on each one.

## Fresh clone test

I cloned feature/sessions-and-players into a separate folder with its own database (book_duel_test), followed the README, and ran the Postman collection: 56 passed, 0 failed. The test found that the player2 variable had an empty value in the export, which I fixed and pushed.

## How the Postman file was made

My local Postman had no Export option. I generated the collection file, imported it into the cloud workspace, ran it there, and exported it from there as Collection v2.1.

## Screenshots

### S1: 201 create (request 01, create a question set)
![S1](evidence/S1-create-201.png)

### S2: 400 with details (request 02)
![S2](evidence/S2-validation-400.png)

### S3: 404 not found (request 08)
![S3](evidence/S3-not-found-404.png)

### S4: 409 SESSION_ALREADY_STARTED (request 18)
![S4](evidence/S4-conflict-409.png)

### S5: rejoin, 200 with the same player_id (request 19)
![S5](evidence/S5-rejoin-200.png)

### S6: request log in the terminal
![S6](evidence/S6-request-log.png)

### S7: collection run, 56 passed, 0 failed
![S7](evidence/S7-collection-run.png)