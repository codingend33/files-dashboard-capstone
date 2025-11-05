import { Module } from '@nestjs/common';
import { FiltersOptionsController } from './filters-options.controller';
import { FiltersOptionsService } from './filters-options.service';
import { FiltersOptionsClient } from './filters-options.client';

@Module({
    controllers: [FiltersOptionsController],
    providers: [FiltersOptionsService, FiltersOptionsClient],
})
export class FiltersOptionsModule { }
