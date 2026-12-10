# Data dictionary

Generated from the database by `npm run docs:dictionary` on 2026-12-10, then described by hand.

### `hosts`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `host_id` | integer | no | auto number | PK | The host account's internal id |
| `username` | varchar(40) | no | | UNIQUE | The host's login name |
| `password_hash` | char(60) | no | | | The bcrypt hash of the host's password |
| `created_at` | date | no | CURRENT_TIMESTAMP | | When the host account was created |

### `users`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | integer | no | auto number | PK | The account's internal id |
| `school_id` | varchar(20) | no | | UNIQUE | The 8-digit student number, or the demo shape 2099-0001 |
| `full_name` | varchar(80) | no | | | The person's full name |
| `email` | varchar(120) | no | | UNIQUE | The account's email address |
| `role` | varchar(20) | no | 'PLAYER' | | PLAYER, HOST or ADMIN |
| `created_at` | date | no | CURRENT_TIMESTAMP | | When the account was created |
| `password_hash` | varchar(60) | yes | | | The bcrypt hash of the account's password, null when none is set |

### `question_sets`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_set_id` | integer | no | auto number | PK | The question set's internal id |
| `host_id` | integer | no | | FK users.user_id | The host account that owns the set |
| `title` | varchar(80) | no | | | The set's title |
| `description` | varchar(255) | yes | | | A longer description of the set |
| `subject` | varchar(60) | yes | | | The subject the set covers |
| `grade_level` | varchar(30) | yes | | | The school year or level the set is for |
| `cover_path` | varchar(255) | yes | | | The public path of the cover picture, or null |
| `created_at` | date | no | CURRENT_TIMESTAMP | | When the set was created |

### `questions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_id` | integer | no | auto number | PK | The question's internal id |
| `question_set_id` | integer | no | | FK question_sets.question_set_id ON DELETE CASCADE | The set the question belongs to |
| `text` | text | no | | | The question text |
| `type` | varchar(15) | no | | | multiple_choice or true_false |
| `time_limit_sec` | smallint | no | 20 | | Seconds the round stays open for this question |
| `position` | smallint | no | | | The question's position inside its set |
| `UNIQUE (question_set_id, position)` | | | | | A position is used only once per set |

### `choices`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `choice_id` | integer | no | auto number | PK | The choice's internal id |
| `question_id` | integer | no | | FK questions.question_id ON DELETE CASCADE | The question this choice belongs to |
| `text` | varchar(120) | no | | | The choice's text |
| `position` | smallint | no | | | The choice's position inside its question |
| `is_correct` | boolean | no | false | | Whether this choice is the correct answer |
| `UNIQUE (question_id, position)` | | | | | A position is used only once per question |

### `sessions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `session_id` | integer | no | auto number | PK | The session's internal id |
| `host_id` | integer | no | | FK users.user_id | The host account that started the game |
| `question_set_id` | integer | no | | FK question_sets.question_set_id | The set the game uses |
| `join_code` | char(6) | no | | UNIQUE | The six-digit code players use to join |
| `status` | varchar(10) | no | 'waiting' | | waiting, playing or ended |
| `end_reason` | varchar(25) | yes | | | last_player_standing, questions_ran_out or host_ended |
| `created_at` | date | no | CURRENT_TIMESTAMP | | When the session was created |
| `started_at` | date | yes | | | When the host started the first round |
| `ended_at` | date | yes | | | When the game ended |

### `session_players`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `session_player_id` | integer | no | auto number | PK | The seat's internal id |
| `session_id` | integer | no | | FK sessions.session_id | The game the seat belongs to |
| `user_id` | integer | no | | FK users.user_id | The account that holds the seat |
| `nickname` | varchar(20) | no | | | The name shown for the player in the game |
| `hp` | smallint | no | 5 | | Hit points remaining; 0 means eliminated |
| `score` | integer | no | 0 | | Points earned from correct answers |
| `is_eliminated` | boolean | no | false | | Whether the player is out of the game |
| `is_winner` | boolean | no | false | | Whether the player won the game |
| `joined_at` | date | no | CURRENT_TIMESTAMP | | When the player joined |
| `UNIQUE (session_id, user_id)` | | | | | One seat per account per game |
| `UNIQUE (session_id, nickname)` | | | | | A nickname is used only once per game |

### `rounds`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `round_id` | integer | no | auto number | PK | The round's internal id |
| `session_id` | integer | no | | FK sessions.session_id | The game the round belongs to |
| `question_id` | integer | no | | FK questions.question_id | The question being played |
| `round_no` | smallint | no | | | The round's number inside its session |
| `status` | varchar(6) | no | 'open' | | open or closed |
| `is_voided` | boolean | no | false | | Whether the round was voided (nobody loses HP) |
| `started_at` | date | no | CURRENT_TIMESTAMP | | When the round started |
| `deadline_at` | date | no | | | When the round closes if nobody answers in time |
| `closed_at` | date | yes | | | When the round was closed |
| `UNIQUE (session_id, round_no)` | | | | | A round number is used only once per session |

### `answers`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `answer_id` | integer | no | auto number | PK | The answer's internal id |
| `session_player_id` | integer | no | | FK session_players.session_player_id | The player who answered |
| `round_id` | integer | no | | FK rounds.round_id | The round the answer belongs to |
| `choice_id` | integer | yes | | FK choices.choice_id | The choice the player picked, null when missing |
| `is_correct` | boolean | no | false | | Whether the choice was correct |
| `damage_taken` | smallint | no | 0 | | HP lost in this round (1 for wrong, 2 for the roulette victim) |
| `score_earned` | integer | no | 0 | | Points earned in this round (100 for a correct answer) |
| `answered_at` | date | yes | | | When the answer was submitted, null when missing |
| `UNIQUE (session_player_id, round_id)` | | | | | A player answers each round at most once |
