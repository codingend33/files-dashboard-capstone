import { Controller, Get } from '@nestjs/common';
import { FiltersOptionsService } from './filters-options.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('filesFilters')
@Controller('files/filters')
export class FiltersOptionsController {
    constructor(private readonly service: FiltersOptionsService) { }

    @Get('options')
    @ApiOperation({ summary: 'Get distinct filter options for files' })
    async getOptions() {
        return await this.service.getFilterOptions();
    }
}
