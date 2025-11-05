// Knex CLI configuration file for running DB migrations and seeds
const path = require('path');
const ROOT = __dirname;                // /app
const DIST = path.join(ROOT, 'dist');  // /app/dist

const MIGRATIONS_DIR = path.join(DIST, 'database', 'migrations');
const SEEDS_DIR      = path.join(DIST, 'database', 'seeds');

module.exports = {
  client: 'mysql2',
  connection: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  },
  migrations: {
    directory: MIGRATIONS_DIR,
    tableName: 'knex_migrations',
    loadExtensions: ['.js'],
    extension: 'js',
  },
  seeds: {
    directory: SEEDS_DIR,
    loadExtensions: ['.js'],
    extension: 'js',
  },
};
