import { FiltersOptionsClient } from '../filters-options.client';
import { Knex } from 'knex';

describe('FiltersOptionsClient - Unit', () => {
    let client: FiltersOptionsClient;
    let mockKnexQueryBuilder: any;
    let mockKnex: any;

    beforeEach(() => {
        mockKnexQueryBuilder = {
            distinct: jest.fn().mockReturnThis(),
            whereNotNull: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            pluck: jest.fn(),
        };

        mockKnex = jest.fn().mockImplementation(() => mockKnexQueryBuilder);

        client = new FiltersOptionsClient(mockKnex as unknown as Knex);
    });

    it('return distinct file types', async () => {
        mockKnexQueryBuilder.pluck.mockResolvedValue(['BAM']);

        const result = await client.getDistinctFileTypes();

        expect(mockKnex).toHaveBeenCalledWith('zcc_file');
        expect(mockKnexQueryBuilder.distinct).toHaveBeenCalledWith('type');
        expect(mockKnexQueryBuilder.whereNotNull).toHaveBeenCalledWith('type');
        expect(mockKnexQueryBuilder.pluck).toHaveBeenCalledWith('type');
        expect(result).toEqual(['BAM']);
    });

    it('return distinct data types', async () => {
        mockKnexQueryBuilder.pluck.mockResolvedValue(['GVCF']);

        const result = await client.getDistinctDataTypes();

        expect(mockKnex).toHaveBeenCalledWith('zcc_metadata');
        expect(mockKnexQueryBuilder.distinct).toHaveBeenCalledWith('value');
        expect(mockKnexQueryBuilder.where).toHaveBeenCalledWith('key', 'data_types');
        expect(mockKnexQueryBuilder.whereNotNull).toHaveBeenCalledWith('value');
        expect(mockKnexQueryBuilder.pluck).toHaveBeenCalledWith('value');
        expect(result).toEqual(['GVCF']);
    });
});
