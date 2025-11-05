import { Knex } from 'knex';

import {
  DynamicModule,
  Global,
  Module,
  Provider,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { knexConnectionConfig } from '../../../knexfile';
import { connectionFactory } from './connection.provider';
import { KNEX_OPTIONS } from './constants';
import {
  INestjsKnexAsyncOptions,
  INestjsKnexOptionsFactory,
} from './interfaces';
import { createKnexProviders } from './knex.provider';
import { KnexService } from './knex.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [KnexService, ...connectionFactory],
  exports: [KnexService, ...connectionFactory],
})
export class KnexModule {
  public static create(): DynamicModule {
    return this.register([
      {
        ...knexConnectionConfig,
        pool: {
          min: 10,
          max: 40,
        },
      },
    ], [
      KNEX_OPTIONS,
    ]);
  }

  /**
   * Registers a configured NestjsKnex Module for import into the current module
   */
  private static register(options: Knex.Config[], constants?: string[]): DynamicModule {
    return {
      module: KnexModule,
      providers: createKnexProviders(options, constants),
    };
  }

  /**
   * Registers a configured NestjsKnex Module for import into the current module
   * using dynamic options (factory, etc)
   */
  private static registerAsync(
    options: INestjsKnexAsyncOptions,
  ): DynamicModule {
    return {
      module: KnexModule,
      providers: [...this.createProviders(options)],
    };
  }

  private static createProviders(options: INestjsKnexAsyncOptions): Provider[] {
    if (options.useExisting || options.useFactory) {
      return [this.createOptionsProvider(options)];
    }

    return [
      this.createOptionsProvider(options),
      {
        provide: options.useClass,
        useClass: options.useClass,
      },
    ];
  }

  private static createOptionsProvider(
    options: INestjsKnexAsyncOptions,
  ): Provider {
    if (options.useFactory) {
      return {
        provide: KNEX_OPTIONS,
        useFactory: options.useFactory,
        inject: options.inject || [],
      };
    }

    return {
      provide: KNEX_OPTIONS,
      useFactory: async (optionsFactory: INestjsKnexOptionsFactory) => (
        optionsFactory.createNestjsKnexOptions()
      ),
      inject: [options.useExisting || options.useClass],
    };
  }
}
