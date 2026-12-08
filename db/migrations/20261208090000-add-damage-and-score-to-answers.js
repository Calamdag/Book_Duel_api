'use strict';

// The data dictionary says an answer row also records the damage taken and the score
// earned in its round, and that a MISSING answer has no choice and no answered_at.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('answers', 'damage_taken', {
      type: Sequelize.SMALLINT,
      allowNull: false,
      defaultValue: 0,
    });
    await queryInterface.addColumn('answers', 'score_earned', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    });
    await queryInterface.sequelize.query('ALTER TABLE answers ALTER COLUMN answered_at DROP DEFAULT');
    await queryInterface.sequelize.query('ALTER TABLE answers ALTER COLUMN answered_at DROP NOT NULL');
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query('UPDATE answers SET answered_at = now() WHERE answered_at IS NULL');
    await queryInterface.sequelize.query('ALTER TABLE answers ALTER COLUMN answered_at SET DEFAULT CURRENT_TIMESTAMP');
    await queryInterface.sequelize.query('ALTER TABLE answers ALTER COLUMN answered_at SET NOT NULL');
    await queryInterface.removeColumn('answers', 'score_earned');
    await queryInterface.removeColumn('answers', 'damage_taken');
  },
};