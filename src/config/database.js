// Database settings for BOTH the running API and sequelize-cli.
// Values come from .env - nothing secret is written in this file.
// When DATABASE_URL is set (Render), the API connects to that URL,
// with SSL when DB_SSL=true.
const env = require('./env');

const baseSettings = {
  logging: false,
  // Track seeders in a table, the same way migrations are tracked,
  // so running "db:seed:all" twice does not insert the data twice.
  seederStorage: 'sequelize',
  pool: { max: 10, min: 0, idle: 10000 },
};

const shared = {
  ...baseSettings,
  username: env.db.user,
  password: env.db.password,
  database: env.db.name,
  host: env.db.host,
  port: env.db.port,
  dialect: 'postgres',
};

const development = { ...shared };

const test = { ...shared };

const production = env.databaseUrl
  ? {
      ...baseSettings,
      url: env.databaseUrl,
      dialect: 'postgres',
      dialectOptions: env.dbSsl
        ? { ssl: { require: true, rejectUnauthorized: false } }
        : {},
    }
  : { ...shared };

module.exports = {
  development,
  test,
  production,
};
