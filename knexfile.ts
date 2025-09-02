require('dotenv').config();

module.exports = {
  client: process.env.DATABASE_CLIENT || 'sqlite',
  connection:
    process.env.DATABASE_CLIENT === 'sqlite'
      ? { filename: process.env.DATABASE_URL || './db/app.db' }
      : process.env.DATABASE_URL,
  useNullAsDefault: true,
  migrations: {
    extension: 'ts',
    directory: './db/migrations',
  },
};