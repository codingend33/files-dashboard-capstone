// src/modules/Update/update.module.ts
import { Module } from '@nestjs/common';
import { FilesUpdateController } from './update.controller';
import { FilesUpdateService } from './update.service';
import { FilesClient } from './update.client';

@Module({
  controllers: [FilesUpdateController],
  providers: [FilesUpdateService, FilesClient],
  exports: [FilesUpdateService], 
})
export class UpdateModule {}
