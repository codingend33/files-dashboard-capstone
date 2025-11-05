import { Global, Module } from '@nestjs/common';
import { Logger } from '../../Services';

@Global()
@Module({
  providers: [
    {
      provide: 'WINSTON_LOGGER',
      useClass: Logger,
    },
    Logger,
  ],
  exports: ['WINSTON_LOGGER'],
})
export class LoggerModule {}
