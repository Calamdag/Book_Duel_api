module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Answer',
    {
      answer_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      session_player_id: { type: DataTypes.INTEGER, allowNull: false },
      round_id: { type: DataTypes.INTEGER, allowNull: false },
      choice_id: { type: DataTypes.INTEGER },                           // null = no answer was given
      is_correct: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      damage_taken: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 0 },
      score_earned: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      answered_at: { type: DataTypes.DATE },                            // null = no answer was given
    },
    { tableName: 'answers', timestamps: false }
  );