import { Module } from '@nestjs/common';
import { KnexModule } from './Knex';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { ConfigModule } from '@nestjs/config';
import configuration from 'src/Config/configuration';
import { AuthModule } from './Auth/Auth.module';
import { ExampleModule } from './example.module';
import { CreateModule } from './Create/create.module';
import { UpdateModule } from './Update/update.module';
import { DeleteModule } from './Delete/Delete.module';
import { FiltersOptionsModule } from './FiltersOptions/filters-options.module'
import { PatientsModule } from 'src/Modules/patients/patients.module'; // import FileModule
import { DownloadModule } from 'src/Modules/Download/download.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    KnexModule.create(),
    WinstonModule.forRoot({
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.errors({ stack: true }),
            winston.format.prettyPrint(),
            winston.format.splat(),
            winston.format.json(),
          ),
        }),
      ],
    }),
    CreateModule,
    UpdateModule,
    FiltersOptionsModule,
    PatientsModule,// register file module
    AuthModule,
    ExampleModule,
    DeleteModule,
    DownloadModule,
  ],
  providers: [],
})
export class AppModule { }