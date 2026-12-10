// ONE Sequelize instance (one connection pool) for the whole API.
// Every other file imports it from here - nobody opens a second one.
const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];

const sequelize = dbConfig.url
  ? new Sequelize(dbConfig.url, dbConfig)
  : new Sequelize(
      dbConfig.database,
      dbConfig.username,
      dbConfig.password,
      dbConfig
    );

// Load your models here, one line each, then add their associations.
const User = require('./user')(sequelize, DataTypes);
const QuestionSet = require('./question-set')(sequelize, DataTypes);
const Question = require('./question')(sequelize, DataTypes);
const Choice = require('./choice')(sequelize, DataTypes);
const Session = require('./session')(sequelize, DataTypes);
const SessionPlayer = require('./session-player')(sequelize, DataTypes);
const Round = require('./round')(sequelize, DataTypes);
const Answer = require('./answer')(sequelize, DataTypes);

// Associations = the relationship lines of the ERD, read in both directions.
User.hasMany(QuestionSet, { foreignKey: 'host_id' });
QuestionSet.belongsTo(User, { foreignKey: 'host_id', as: 'host' });
QuestionSet.hasMany(Question, { foreignKey: 'question_set_id' });
Question.belongsTo(QuestionSet, { foreignKey: 'question_set_id' });
Question.hasMany(Choice, { foreignKey: 'question_id' });
Choice.belongsTo(Question, { foreignKey: 'question_id' });
QuestionSet.hasMany(Session, { foreignKey: 'question_set_id' });
Session.belongsTo(QuestionSet, { foreignKey: 'question_set_id' });
Session.hasMany(SessionPlayer, { foreignKey: 'session_id' });
SessionPlayer.belongsTo(Session, { foreignKey: 'session_id' });
User.hasMany(SessionPlayer, { foreignKey: 'user_id' });
SessionPlayer.belongsTo(User, { foreignKey: 'user_id' });

// A session is played in rounds; a round asks one question and collects answers.
Session.hasMany(Round, { foreignKey: 'session_id' });
Round.belongsTo(Session, { foreignKey: 'session_id' });
Question.hasMany(Round, { foreignKey: 'question_id' });
Round.belongsTo(Question, { foreignKey: 'question_id' });
Round.hasMany(Answer, { foreignKey: 'round_id' });
Answer.belongsTo(Round, { foreignKey: 'round_id' });
SessionPlayer.hasMany(Answer, { foreignKey: 'session_player_id' });
Answer.belongsTo(SessionPlayer, { foreignKey: 'session_player_id' });
Choice.hasMany(Answer, { foreignKey: 'choice_id' });
Answer.belongsTo(Choice, { foreignKey: 'choice_id' });

module.exports = {
  sequelize,
  Sequelize,
  DataTypes,
  User,
  QuestionSet,
  Question,
  Choice,
  Session,
  SessionPlayer,
  Round,
  Answer,
};