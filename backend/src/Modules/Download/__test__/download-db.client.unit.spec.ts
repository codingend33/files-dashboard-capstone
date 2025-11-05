import { DownloadDbClient } from '../download-db.client';
import { Knex } from 'knex';

describe('DownloadDbClient - Unit', () => {
    let client: DownloadDbClient;
    let mockQueryBuilder: any;
    let mockKnex: any;

    beforeEach(() => {
        mockQueryBuilder = {
            select: jest.fn().mockReturnThis(),
            modify: jest.fn().mockImplementation(fn => {
                fn(mockQueryBuilder);
                return mockQueryBuilder;
            }),
            distinct: jest.fn().mockReturnThis(),
            whereIn: jest.fn().mockReturnThis(),
            orderBy: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            whereExists: jest.fn().mockReturnThis(),
        };

        mockKnex = jest.fn().mockImplementation(() => mockQueryBuilder);

        client = new DownloadDbClient(mockKnex as unknown as Knex);
    });

    it('getAllPatientIds should return patient_id list', async () => {
        mockQueryBuilder.distinct.mockResolvedValue([
            { patient_id: 'p001' },
            { patient_id: 'p002' },
        ]);

        const result = await client.getAllPatientIds({ search: 'abc' });

        expect(mockKnex).toHaveBeenCalledWith('zcc_file');
        expect(result).toEqual(['p001', 'p002']);
    });

    it('getSortedFilesByIds should build proper query', async () => {
        mockQueryBuilder.select.mockResolvedValue([
            { id: 'f1', patient_id: 'p001' },
            { id: 'f2', patient_id: 'p002' },
        ]);

        const result = await client.getSortedFilesByIds(['f1', 'f2'], {
            sortBy: 'created_at',
            sortOrder: 'desc',
        });

        expect(mockKnex).toHaveBeenCalledWith('zcc_file as z');
        expect(result.length).toBe(2);
    });

    it('getFilesForPatients should handle all filter conditions', async () => {
        mockQueryBuilder.select.mockResolvedValue([{ id: 'f1' }]);

        const result = await client.getFilesForPatients(['p001'], {
            dataTypes: ['WGS'],
            fileTypes: ['BAM'],
            fileSizeMin: 1000,
            fileSizeMax: 2000,
            sortBy: 'created_at',
            sortOrder: 'desc',
        });

        expect(mockKnex).toHaveBeenCalledWith('zcc_file as z');
        expect(mockQueryBuilder.where).toHaveBeenCalledWith('z.patient_id', 'p001');
        expect(mockQueryBuilder.whereExists).toHaveBeenCalled(); // dataTypes
        expect(mockQueryBuilder.whereIn).toHaveBeenCalledWith('z.type', ['BAM']); // fileTypes
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('z.size', '>=', 1000);
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('z.size', '<=', 2000);
        expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('z.created_at', 'desc');
        expect(result.totalPatientsCount).toBe(1);
    });

});
