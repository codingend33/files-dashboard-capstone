import { PatientsClient } from '../patients.client';
import { Knex } from 'knex';

describe('PatientsClient - Internal SQL Construction', () => {
    let client: PatientsClient;
    let mockKnex: any;

    beforeEach(() => {
        // Mock knex instance with .raw() and .where()
        mockKnex = {
            raw: jest.fn((sql: string, bindings: any[]) => ({
                sql,
                bindings
            })),
        };
        client = new PatientsClient(mockKnex as unknown as Knex);
    });


    describe('applyFileFilters', () => {
        let qb: any;

        beforeEach(() => {
            qb = {
                where: jest.fn().mockReturnThis(),
                whereIn: jest.fn().mockReturnThis(),
                whereExists: jest.fn().mockReturnThis(),
            };
        });

        it('applies fileSizeMin and fileSizeMax filters', () => {
            client['applyFileFilters'](qb, {
                fileSizeMin: 10,
                fileSizeMax: 100,
            });

            expect(qb.where).toHaveBeenCalledWith('z.size', '>=', 10);
            expect(qb.where).toHaveBeenCalledWith('z.size', '<=', 100);
        });

        it('applies fileTypes filter', () => {
            client['applyFileFilters'](qb, {
                fileTypes: ['PDF', 'PNG'],
            });

            expect(qb.whereIn).toHaveBeenCalledWith('z.type', ['PDF', 'PNG']);
        });

        it('applies search filter', () => {
            const mockWhere = jest.fn().mockReturnThis();
            qb.where = mockWhere;

            client['applyFileFilters'](qb, { search: 'xyz' });

            expect(mockWhere).toHaveBeenCalled();
            const callback = mockWhere.mock.calls[0][0];

            // simulate query builder for .orWhere
            const innerQuery = {
                where: jest.fn().mockReturnThis(),
                orWhere: jest.fn().mockReturnThis(),
            };

            callback(innerQuery);

            expect(innerQuery.where).toHaveBeenCalledWith('z.patient_id', 'like', '%xyz%');
            expect(innerQuery.orWhere).toHaveBeenCalledWith('z.name', 'like', '%xyz%');
            expect(innerQuery.orWhere).toHaveBeenCalledWith('z.biosample_id', 'like', '%xyz%');
        });

        it('applies dataTypes filter with whereExists', () => {
            client['applyFileFilters'](qb, {
                dataTypes: ['GVCF', 'SNV'],
            });

            expect(qb.whereExists).toHaveBeenCalled();
        });
    });


    describe('patientMetadataSubquery', () => {
        it('generates correct raw SQL with bindings', () => {
            const result = client['patientMetadataSubquery']('study');

            expect(mockKnex.raw).toHaveBeenCalled();
            const [sql, bindings] = mockKnex.raw.mock.calls[0];

            expect(sql).toContain('GROUP_CONCAT');
            expect(sql).toContain('FROM zcc_metadata m');
            expect(bindings).toEqual(['study', 'study']);

            // test returned raw result
            expect(result).toEqual({
                sql,
                bindings,
            });
        });
    });


    describe('fileMetadataSubquery', () => {
        it('generates correct raw SQL with bindings', () => {
            const result = client['fileMetadataSubquery']('data_types');

            expect(mockKnex.raw).toHaveBeenCalled();
            const [sql, bindings] = mockKnex.raw.mock.calls[0];

            expect(sql).toContain('FROM zcc_metadata m');
            expect(sql).toContain('WHERE m.file_id = z.id');
            expect(sql).toContain('AND m.key = ?');
            expect(bindings).toEqual(['data_types', 'data_types']);

            expect(result).toEqual({ sql, bindings });
        });

    });
});
