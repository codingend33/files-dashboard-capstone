import { Test, TestingModule } from '@nestjs/testing';
import { FiltersOptionsController } from '../filters-options.controller';
import { FiltersOptionsService } from '../filters-options.service';
import { FiltersOptionsClient } from '../filters-options.client';

describe('FiltersOptionsController - Integration', () => {
    let controller: FiltersOptionsController;

    const mockClient = {
        getDistinctFileTypes: jest.fn(),
        getDistinctDataTypes: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [FiltersOptionsController],
            providers: [
                FiltersOptionsService,
                {
                    provide: FiltersOptionsClient,
                    useValue: mockClient,
                },
            ],
        }).compile();

        controller = module.get<FiltersOptionsController>(FiltersOptionsController);
    });

    it('should return filter options from service through controller', async () => {
        const mockFileTypes = ['BAN', 'PNG'];
        const mockDataTypes = ['GVCF'];

        mockClient.getDistinctFileTypes.mockResolvedValue(mockFileTypes);
        mockClient.getDistinctDataTypes.mockResolvedValue(mockDataTypes);

        const result = await controller.getOptions();

        expect(result).toEqual({
            file_types: mockFileTypes,
            data_types: mockDataTypes,
        });

        expect(mockClient.getDistinctFileTypes).toHaveBeenCalledTimes(1);
        expect(mockClient.getDistinctDataTypes).toHaveBeenCalledTimes(1);
    });
});
