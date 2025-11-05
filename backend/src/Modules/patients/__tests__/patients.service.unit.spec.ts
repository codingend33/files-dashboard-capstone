import { Test, TestingModule } from '@nestjs/testing';
import { PatientsService } from '../patients.service';
import { PatientsClient } from '../patients.client';
import { GetPatientsSummaryResponse } from '../dto/get-patients-summary.response';
import { GetPatientFilesResponse } from '../dto/get-patient-files.response';
import { GetPatientFilesDto } from '../dto/get-patient-files.request';
import { NotFoundException } from '@nestjs/common';

describe('PatientsService', () => {
    let service: PatientsService;
    let client: PatientsClient;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                PatientsService,
                {
                    provide: PatientsClient,
                    useValue: {
                        getPatientSummaries: jest.fn(),
                        getPatientFiles: jest.fn(),
                        checkPatientExists: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get(PatientsService);
        client = module.get(PatientsClient);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    // ==============================
    // getPatientSummaries() Tests
    // ==============================

    it('getPatientSummaries() - return summary data', async () => {
        const mockResult: GetPatientsSummaryResponse = {
            totalPatientsCount: 1,
            summaries: [
                {
                    patient_id: 'P001',
                    total_size: 1048576,
                    file_count: 3,
                    created_date: '2025-08-01',
                    file_types: 'PDF',
                    genome: 'hg19',
                    study: 'CancerStudy',
                    sequencing: 'WGS',
                    data_types: 'SNV',
                },
            ],
        };

        jest
            .spyOn(client, 'getPatientSummaries')
            .mockResolvedValue(mockResult);

        const queryDto = { page: 1, pageSize: 20 };
        const result = await service.getPatientSummaries(queryDto);

        expect(result.totalPatientsCount).toBe(1);
        expect(result.summaries).toHaveLength(1);
        expect(result.summaries[0].patient_id).toBe('P001');
        expect(result.summaries[0].total_size).toBe(1048576);
    });

    it('getPatientSummaries() - return empty when no patients found', async () => {
        jest
            .spyOn(client, 'getPatientSummaries')
            .mockResolvedValue({
                totalPatientsCount: 0,
                summaries: [],
            });

        const queryDto = { page: 1, pageSize: 20 };
        const result = await service.getPatientSummaries(queryDto);

        expect(result.totalPatientsCount).toBe(0);
        expect(result.summaries).toEqual([]);
        expect(result.message).toMatch(/no patient/i);
    });

    it('getPatientSummaries() - throw error when client throws', async () => {
        const error = new Error('DB timeout');
        jest
            .spyOn(client, 'getPatientSummaries')
            .mockRejectedValue(error);

        const queryDto = { page: 1, pageSize: 20 };

        await expect(
            service.getPatientSummaries(queryDto),
        ).rejects.toThrow('DB timeout');
    });

    // ==============================
    // getPatientFiles() Tests
    // ==============================

    it('getPatientFiles() - return file list with pagination and filters', async () => {

        const mockResult: GetPatientFilesResponse = {
            totalFileCount: 1,
            files: [
                {
                    id: 1,
                    patient_id: 'P001',
                    name: 'test_file.png',
                    biosample_id: 'S001',
                    size: 1048576,
                    created_at: '2025-08-01',
                    ref_genome: 'hg38',
                    study: ['prism'],
                    file_type: ['PDF'],
                    data_types: ['SNV'],
                    sequencing: ['WGS'],
                },
            ],
        };
        jest.spyOn(client, 'checkPatientExists').mockResolvedValue(true);
        jest
            .spyOn(client, 'getPatientFiles')
            .mockResolvedValue(mockResult);

        const queryDto: GetPatientFilesDto = {
            patientId: 'P001',
            page: 1,
            pageSize: 20,
            sortBy: 'created_date',
            sortOrder: 'desc',
            fileTypes: ['PDF'],
            dataTypes: ['SNV'],
            fileSizeMin: 0,
            fileSizeMax: 100000000,
        };

        const result = await service.getPatientFiles(queryDto);

        expect(result.totalFileCount).toBe(1);
        expect(result.files).toHaveLength(1);
        expect(result.files[0].id).toBe(1);
        expect(result.files[0].file_type).toEqual(['PDF']);
    });

    it('getPatientFiles() - return message and empty array when no files found', async () => {
        jest.spyOn(client, 'checkPatientExists').mockResolvedValue(true);
        jest.spyOn(client, 'getPatientFiles').mockResolvedValue({ totalFileCount: 0, files: [] });

        const dto = { patientId: 'P002', page: 1, pageSize: 20 };
        const result = await service.getPatientFiles(dto);

        expect(result.totalFileCount).toBe(0);
        expect(result.files).toEqual([]);
        expect(result.message).toMatch(/no files found/i);
    });

    it('getPatientFiles() - throw NotFoundException when patient not exists', async () => {
        jest.spyOn(client, 'checkPatientExists').mockResolvedValue(false);

        const dto = { patientId: 'P999', page: 1, pageSize: 20 };
        await expect(service.getPatientFiles(dto)).rejects.toThrow(NotFoundException);
    });


    it('getPatientFiles() - throw error when client throws', async () => {
        jest.spyOn(client, 'checkPatientExists').mockResolvedValue(true);
        jest.spyOn(client, 'getPatientFiles').mockRejectedValue(new Error('File DB timeout'));

        const dto = { patientId: 'P003', page: 1, pageSize: 20 };
        await expect(service.getPatientFiles(dto)).rejects.toThrow('File DB timeout');
    });
});
