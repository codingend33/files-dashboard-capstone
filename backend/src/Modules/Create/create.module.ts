import { Module } from '@nestjs/common';
import { FilesController } from './create.controller';
import { FilesService } from './create.service';
import { FilesClient } from './create.client';

@Module({
  controllers: [FilesController],
  providers: [FilesService, FilesClient],
  exports: [FilesService],
})
export class CreateModule {}
