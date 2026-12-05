// What the Library Game Hub shows about YOUR game (Hub Contract, rule 1).
const pkg = require('../../package.json');

module.exports = {
  slug: 'book-duel',            // lower case with hyphens
  name: 'Book Duel',            // the name players will see
  team: 'Team 1 (BSCS 3-1)',    // my group's name and section
  developer: 'Calamdag',        // my GitHub username: this build is mine
  description: 'Players join using a 6-digit code, answer timed quiz questions to earn points and protect their HP, and compete until one player remains as the winner.',
  min_players: 2,               // a session needs at least 2 players to start (see the Game Concept)
  max_players: 30,
  version: pkg.version,         // read from package.json, do not edit here
};