import { Injectable, Inject } from '@nestjs/common';
import { Knex } from 'knex';

@Injectable()
export class FiltersOptionsClient {
    constructor(@Inject('KNEX_CONNECTION') private readonly knex: Knex) { }

    async getDistinctFileTypes(): Promise<string[]> {
        return this.knex('zcc_file')
            .distinct('type')
            .whereNotNull('type')
            .pluck('type');
    }

    async getDistinctDataTypes(): Promise<string[]> {
        return this.knex('zcc_metadata')
            .distinct('value')
            .where('key', 'data_types')
            .whereNotNull('value')
            .pluck('value');
    }
}
