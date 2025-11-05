import { FiltersOptionsService } from '../filters-options.service';
import { FiltersOptionsClient } from '../filters-options.client';
import { InternalServerErrorException } from '@nestjs/common';

describe('FiltersOptionsService - Unit', () => {
    let service: FiltersOptionsService;
    let mockClient: jest.Mocked<FiltersOptionsClient>;

    beforeEach(() => {
        mockClient = {
            getDistinctFileTypes: jest.fn(),
            getDistinctDataTypes: jest.fn(),
        } as unknown as jest.Mocked<FiltersOptionsClient>;

        service = new FiltersOptionsService(mockClient);
    });

    it('return filter options when client resolves successfully', async () => {
        mockClient.getDistinctFileTypes.mockResolvedValue(['PNG']);
        mockClient.getDistinctDataTypes.mockResolvedValue(['GVCF']);

        const result = await service.getFilterOptions();

        expect(result).toEqual({
            file_types: ['PNG'],
            data_types: ['GVCF'],
        });
    });

    it('throw error if client throws', async () => {
        mockClient.getDistinctFileTypes.mockRejectedValue(new Error('DB error'));

        await expect(service.getFilterOptions()).rejects.toThrow(InternalServerErrorException);
    });
});
