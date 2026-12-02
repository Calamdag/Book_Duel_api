'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // A bcrypt hash is always 60 characters. Null means "no password yet".
    await queryInterface.addColumn('users', 'password_hash', {
      type: Sequelize.STRING(60),
      allowNull: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('users', 'password_hash');
  },
};