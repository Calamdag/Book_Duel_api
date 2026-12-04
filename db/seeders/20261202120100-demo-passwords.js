'use strict';

const bcrypt = require('bcryptjs');

// The demo password of the seeded accounts. It is public: it is written in
// README.md under "Demo accounts". Never use it for a real account.
const DEMO_PASSWORD = 'Duel-Reads-731';

module.exports = {
  async up(queryInterface) {
    const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
    // Only accounts that have no password yet, so seeding twice changes nothing.
    await queryInterface.bulkUpdate('users', { password_hash: hash }, { password_hash: null });
  },

  async down(queryInterface) {
    await queryInterface.bulkUpdate('users', { password_hash: null }, {});
  },
};