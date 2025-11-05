import * as winston from 'winston';
import { Injectable } from '@nestjs/common';

@Injectable()
export class Logger {
  private logger: winston.Logger;

  constructor() {
    this.initLogger();
  }

  getLogger(): winston.Logger {
    return this.logger;
  }

  private initLogger(): void {
    this.logger = winston.createLogger({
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
    });
  }
}
