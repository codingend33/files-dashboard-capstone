import { normalizeString } from "src/Utils/string.util";


//Configuration definition and a factory function to read environment variables from the .env file, 
//convert them into a typed TypeScript object, and apply type constraints.
export interface IDatabaseConnectionConfig {
  host: string;
  port: string;
  user: string;
  password: string;
  database: string;
}

export interface IDatabaseConfig {
  connection: IDatabaseConnectionConfig;
}

export interface IAuthADCredentialsConfig {
  tenantID: string;
  clientID: string;
}

export interface IAuthADMetadataConfig {
  authority: string;
  sts: string;
  discovery: string;
  version: string;
}

export interface IAuthADSettingsConfig {
  validateIssuer: boolean;
  passReqToCallback: boolean;
  loggingLevel: 'info' | 'warn' | 'error';
  loggingNoPII: boolean;
}

export interface IAuthADConfig {
  credentials: IAuthADCredentialsConfig;
  metadata: IAuthADMetadataConfig;
  settings: IAuthADSettingsConfig;
}

export interface IAuthConfig {
  ad: IAuthADConfig;
}

export interface IConfig {
  database: IDatabaseConfig;
  auth: IAuthConfig;
}



export default (): IConfig => ({
  database: {
    connection: {
      host: normalizeString(process.env.DB_HOST),
      port: normalizeString(process.env.DB_PORT),
      user: normalizeString(process.env.DB_USERNAME),
      password: normalizeString(process.env.DB_PASSWORD),
      database: normalizeString(process.env.DB_NAME),
    },
  },
  auth: {
    ad: {
      credentials: {
        tenantID: normalizeString(process.env.AUTH_AD_TENANT_ID),
        clientID: normalizeString(process.env.AUTH_AD_CLIENT_ID),
      },
      metadata: {
        sts: process.env.AUTH_AD_METADATA_STS,
        authority: process.env.AUTH_AD_METADATA_AUTHORITY,
        discovery: process.env.AUTH_AD_METADATA_DISCOVERY,
        version: process.env.AUTH_AD_METADATA_VERSION,
      },
      settings: {
        validateIssuer: true,
        passReqToCallback: false,
        loggingLevel: 'error',
        loggingNoPII: true,
      },
    },
  },
});