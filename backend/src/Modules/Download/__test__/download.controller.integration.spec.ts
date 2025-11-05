import { Test, TestingModule } from '@nestjs/testing';
import { DownloadController } from '../download.controller';
import { DownloadService } from '../download.service';
import { GetDownloadLinkResponse } from '../dto/get-download-link.response';

describe('DownloadController - Integration', () => {
    let controller: DownloadController;
    let service: DownloadService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [DownloadController],
            providers: [
                {
                    provide: DownloadService,
                    useValue: {
                        getDownloadUrls: jest.fn(),
                    },
                },
            ],
        }).compile();

        controller = module.get(DownloadController);
        service = module.get(DownloadService);
    });

    it('should call service and return response', async () => {
        const mockResponse: GetDownloadLinkResponse = {
            downloadLinks: [{ fileId: 'file1', fileName: 'a.png', url: 'http://s3.com/file1' }],
            totalCount: 1,
            missingFileNames: [],
        };

        jest.spyOn(service, 'getDownloadUrls').mockResolvedValue(mockResponse);

        const result = await controller.getDownloadUrls({
            allChecked: true,
            selectedPatients: [],
            selectedFiles: {},
            ignoredFiles: {},
        });

        expect(result).toEqual(mockResponse);
        expect(service.getDownloadUrls).toHaveBeenCalled();
    });
});
