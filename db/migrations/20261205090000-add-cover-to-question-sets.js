'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // The public path of the cover picture, like /uploads/covers/set-2-<random>.png.
    // Null means "no cover yet".
    await queryInterface.addColumn('question_sets', 'cover_path', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('question_sets', 'cover_path');
  },
};