import { Module } from '@nestjs/common';
import { DeleteController } from 'src/Modules/Delete/Delete.controller';
import { DeleteService } from 'src/Modules/Delete/Delete.service';
import { DeleteClient } from 'src/Modules/Delete/Delete.client';

@Module({
  imports: [],
  controllers: [DeleteController],
  providers: [DeleteService, DeleteClient],
  exports: [DeleteService],
})
export class DeleteModule {} 