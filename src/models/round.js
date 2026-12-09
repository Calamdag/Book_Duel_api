
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Round',
    {
      round_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      session_id: { type: DataTypes.INTEGER, allowNull: false },
      question_id: { type: DataTypes.INTEGER, allowNull: false },
      round_no: { type: DataTypes.SMALLINT, allowNull: false },        // 1, 2, 3... in a session
      status: { type: DataTypes.STRING(6), allowNull: false, defaultValue: 'open' }, // open or closed
      is_voided: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      started_at: { type: DataTypes.DATE, allowNull: false },
      deadline_at: { type: DataTypes.DATE, allowNull: false },
      closed_at: { type: DataTypes.DATE },
    },
    { tableName: 'rounds', timestamps: false }
  );