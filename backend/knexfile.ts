import * as fs from 'fs';
import * as path from 'path';

import * as dotenv from 'dotenv';

import { Knex } from 'knex';
import { dbConfigSchema } from './dbconfig.schema';
import { normalizeString } from './src/Utils/string.util';

dotenv.config();

function getDefaultConnectionConfiguration(): Knex.ConnectionConfig {
  const config = {
    database: normalizeString(process.env.DB_NAME),
    host: normalizeString(process.env.DB_HOST),
    password: normalizeString(process.env.DB_PASSWORD),
    port: parseInt(process.env.DB_PORT, 10),
    user: normalizeString(process.env.DB_USERNAME),
    ...(process.env.DB_SSL_CA
      || process.env.DB_SSL_CERT
      || process.env.DB_SSL_KEY
      ? {
        ssl: {
          ...(process.env.DB_SSL_CA
            ? {
              ca: fs.readFileSync(path.resolve(process.env.DB_SSL_CA)),
            }
            : {}),
          ...(process.env.DB_SSL_CERT
            ? {
              cert: fs.readFileSync(
                path.resolve(__dirname, process.env.DB_SSL_CERT),
              ),
            }
            : {}),
          ...(process.env.DB_SSL_KEY
            ? {
              key: fs.readFileSync(
                path.resolve(__dirname, process.env.DB_SSL_KEY),
              ),
            }
            : {}),
        },
      }
      : {}),
  };
  return config;
}

function getConnectionConfiguration(): Knex.Config {
  const config = getDefaultConnectionConfiguration();

  const { error, value } = dbConfigSchema.validate(config);
  if (error) {
    console.error(error);
    throw error;
  }

  return {
    connection: {
      database: value.database,
      host: value.host,
      password: value.password,
      port: value.port,
      user: value.user,
      ssl: value.ssl,
      typeCast(field, next): any {
        if (field.type === 'TINY' && field.length === 1) {
          const content = field.string();
          return content === null ? content : content === '1'; // 1 = true, 0 = false
        }
        return next();
      },
    },
  };
}

function knexConfig(): Knex.Config {
  const connectionConfig = getConnectionConfiguration();
  return {
    client: 'mysql2',
    ...connectionConfig,
    migrations: {
      directory: 'database/migrations',
      tableName: 'knex_migrations',
      extension: 'ts',
    },
    seeds: {
      directory: 'database/seeds',
    },
  };
}

export const knexConnectionConfig = knexConfig();
export default knexConnectionConfig;
