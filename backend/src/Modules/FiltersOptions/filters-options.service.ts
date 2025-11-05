import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { FiltersOptionsClient } from './filters-options.client';

@Injectable()
export class FiltersOptionsService {

    constructor(private readonly client: FiltersOptionsClient) { }

    async getFilterOptions() {
        try {
            const fileTypes = await this.client.getDistinctFileTypes();
            const dataTypes = await this.client.getDistinctDataTypes();

            return {
                file_types: fileTypes,
                data_types: dataTypes,
            };

        } catch (error) {
            throw new InternalServerErrorException('Failed to fetch filter options');
        }
    }
}
