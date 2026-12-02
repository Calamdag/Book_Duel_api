'use strict';

const bcrypt = require('bcryptjs');

// Same public demo password as the other demo accounts (see README.md, "Demo accounts").
const DEMO_PASSWORD = 'Duel-Reads-731';
const ADMIN_SCHOOL_ID = '2099-0900';

module.exports = {
  async up(queryInterface) {
    // Do nothing when the admin already exists, so seeding twice changes nothing.
    const existing = await queryInterface.rawSelect(
      'users',
      { where: { school_id: ADMIN_SCHOOL_ID } },
      ['user_id']
    );
    if (existing) return;

    await queryInterface.bulkInsert('users', [
      {
        school_id: ADMIN_SCHOOL_ID,
        full_name: 'Demo Admin',
        email: 'admin@demo.test',
        role: 'ADMIN',
        password_hash: await bcrypt.hash(DEMO_PASSWORD, 10),
        created_at: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', { school_id: ADMIN_SCHOOL_ID });
  },
};