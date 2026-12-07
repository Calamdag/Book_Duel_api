'use strict';

// The data dictionary says: deleting a set deletes its questions, and deleting a
// question deletes its choices. The first migrations did not add ON DELETE CASCADE.
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(
      'ALTER TABLE questions DROP CONSTRAINT IF EXISTS questions_question_set_id_fkey'
    );
    await queryInterface.addConstraint('questions', {
      fields: ['question_set_id'],
      type: 'foreign key',
      name: 'questions_question_set_id_fkey',
      references: { table: 'question_sets', field: 'question_set_id' },
      onDelete: 'CASCADE',
    });

    await queryInterface.sequelize.query(
      'ALTER TABLE choices DROP CONSTRAINT IF EXISTS choices_question_id_fkey'
    );
    await queryInterface.addConstraint('choices', {
      fields: ['question_id'],
      type: 'foreign key',
      name: 'choices_question_id_fkey',
      references: { table: 'questions', field: 'question_id' },
      onDelete: 'CASCADE',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint('choices', 'choices_question_id_fkey');
    await queryInterface.addConstraint('choices', {
      fields: ['question_id'],
      type: 'foreign key',
      name: 'choices_question_id_fkey',
      references: { table: 'questions', field: 'question_id' },
    });

    await queryInterface.removeConstraint('questions', 'questions_question_set_id_fkey');
    await queryInterface.addConstraint('questions', {
      fields: ['question_set_id'],
      type: 'foreign key',
      name: 'questions_question_set_id_fkey',
      references: { table: 'question_sets', field: 'question_set_id' },
    });
  },
};