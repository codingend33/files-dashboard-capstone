import { DownloadService } from '../download.service';
import { DownloadDbClient } from '../download-db.client';
import { DownloadS3Client } from '../download-s3.client';
import { GetDownloadLinkRequestDto } from '../dto/get-download-link.request';

describe('DownloadService - Unit', () => {
    let service: DownloadService;
    let mockDbClient: jest.Mocked<DownloadDbClient>;
    let mockS3Client: jest.Mocked<DownloadS3Client>;

    beforeEach(() => {
        mockDbClient = {
            getAllPatientIds: jest.fn(),
            getFilesForPatients: jest.fn(),
            getSortedFilesByIds: jest.fn(),
            getFileNamesByIds: jest.fn(),
        } as any;

        mockS3Client = {
            getPresignedUrls: jest.fn(),
        } as any;

        service = new DownloadService(mockDbClient, mockS3Client);
    });

    it('throw error if nothing is selected and allChecked is false', async () => {
        const dto: GetDownloadLinkRequestDto = {
            allChecked: false,
            selectedPatients: [],
            selectedFiles: {},
            ignoredFiles: {},
        };

        await expect(service.getDownloadUrls(dto)).rejects.toThrow('Invalid parameters');
    });

    it('return downloadLinks with filenames (allChecked)', async () => {
        mockDbClient.getAllPatientIds.mockResolvedValue(['p001']);
        mockDbClient.getFilesForPatients.mockResolvedValue({ patientfiles: { p001: { files: [{ id: 'file1' }] } } });
        mockDbClient.getSortedFilesByIds.mockResolvedValue([]);
        mockDbClient.getFileNamesByIds.mockResolvedValue([{ id: 'file1', file_name: 'a.png' }]);
        mockS3Client.getPresignedUrls.mockResolvedValue([{ fileId: 'file1', url: 'http://test_url.com/file1' }]);

        const dto: GetDownloadLinkRequestDto = {
            allChecked: true,
            filterParam: {},
            selectedPatients: [],
            selectedFiles: {},
            ignoredFiles: {},
        };

        const result = await service.getDownloadUrls(dto);

        expect(result.downloadLinks).toEqual([{ fileId: 'file1', fileName: 'a.png', url: 'http://test_url.com/file1' }]);
        expect(result.totalCount).toBe(1);
        expect(result.missingFileNames).toEqual([]);
    });

    it('handle selectedPatients', async () => {
        mockDbClient.getFilesForPatients.mockResolvedValue({ patientfiles: { p001: { files: [{ id: 'file1' }] } } });
        mockDbClient.getFileNamesByIds.mockResolvedValue([{ id: 'file1', file_name: 'file1.txt' }]);
        mockS3Client.getPresignedUrls.mockResolvedValue([{ fileId: 'file1', url: 'http://test_url.com/file1' }]);

        const result = await service.getDownloadUrls({
            allChecked: false,
            selectedPatients: ['p001'],
            selectedFiles: {},
            ignoredFiles: {},
            filterParam: {},
        });

        expect(result.downloadLinks[0].fileName).toBe('file1.txt');
    });

    it('handle selectedFiles and merge correctly', async () => {
        mockDbClient.getSortedFilesByIds.mockResolvedValue([{ id: 'file2', patient_id: 'p002' }]);
        mockDbClient.getFileNamesByIds.mockResolvedValue([{ id: 'file2', file_name: 'file2.txt' }]);
        mockS3Client.getPresignedUrls.mockResolvedValue([{ fileId: 'file2', url: 'http://test_url.com/file2' }]);

        const result = await service.getDownloadUrls({
            allChecked: false,
            selectedPatients: [],
            selectedFiles: { p002: ['file2'] },
            ignoredFiles: {},
            filterParam: {},
        });

        expect(result.downloadLinks[0].fileId).toBe('file2');
    });

    it('exclude ignored files', async () => {
        mockDbClient.getAllPatientIds.mockResolvedValue(['p001']);
        mockDbClient.getFilesForPatients.mockResolvedValue({
            patientfiles: {
                p001: { files: [{ id: 'file1' }, { id: 'file2' }] },
            },
        });
        mockDbClient.getFileNamesByIds.mockResolvedValue([{ id: 'file1', file_name: 'file1.txt' }]);
        mockS3Client.getPresignedUrls.mockResolvedValue([{ fileId: 'file1', url: 'http://test_url.com/file1' }]);

        const result = await service.getDownloadUrls({
            allChecked: true,
            selectedPatients: [],
            selectedFiles: {},
            ignoredFiles: { p001: ['file2'] },
            filterParam: {},
        });

        expect(result.downloadLinks).toHaveLength(1);
        expect(result.downloadLinks[0].fileId).toBe('file1');
    });

    it('populate missingFileNames when S3 does not return all links', async () => {
        mockDbClient.getAllPatientIds.mockResolvedValue(['p001']);
        mockDbClient.getFilesForPatients.mockResolvedValue({
            patientfiles: {
                p001: { files: [{ id: 'file1' }, { id: 'file2' }] },
            },
        });
        mockS3Client.getPresignedUrls.mockResolvedValue([{ fileId: 'file1', url: 'http://s3.com/file1' }]);
        mockDbClient.getFileNamesByIds.mockImplementation(async (ids: string[]) => {
            return ids.map(id => ({ id, file_name: `${id}.txt` }));
        });

        const result = await service.getDownloadUrls({
            allChecked: true,
            filterParam: {},
            selectedPatients: [],
            selectedFiles: {},
            ignoredFiles: {},
        });

        expect(result.downloadLinks).toHaveLength(1);
        expect(result.missingFileNames).toEqual(['file2.txt']);
    });

    it('use "Unknown" when file name is missing', async () => {
        mockDbClient.getAllPatientIds.mockResolvedValue(['p001']);
        mockDbClient.getFilesForPatients.mockResolvedValue({ patientfiles: { p001: { files: [{ id: 'file1' }] } } });
        mockS3Client.getPresignedUrls.mockResolvedValue([{ fileId: 'file1', url: 'http://test_url.com/file1' }]);
        mockDbClient.getFileNamesByIds.mockResolvedValue([]);

        const result = await service.getDownloadUrls({
            allChecked: true,
            filterParam: {},
            selectedPatients: [],
            selectedFiles: {},
            ignoredFiles: {},
        });

        expect(result.downloadLinks[0].fileName).toBe('Unknown');
    });
});
