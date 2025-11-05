import { DownloadS3Client } from '../download-s3.client';
import { Knex } from 'knex';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

jest.spyOn(console, 'error').mockImplementation(() => { });

jest.mock('@aws-sdk/s3-request-presigner', () => ({
    getSignedUrl: jest.fn(),
}));

describe('DownloadS3Client - Unit', () => {
    let client: DownloadS3Client;
    let mockKnex: any;
    let mockQueryBuilder: any;

    beforeEach(() => {
        mockQueryBuilder = {
            whereIn: jest.fn().mockReturnThis(),
            select: jest.fn().mockResolvedValue([
                { file_id: 'file1', bucket: 'my-bucket', key: 'file1', etag: 'etag1' },
            ]),
        };

        mockKnex = jest.fn().mockImplementation(() => mockQueryBuilder);

        client = new DownloadS3Client(mockKnex as unknown as Knex);
    });

    it('should return presigned URLs', async () => {
        (getSignedUrl as jest.Mock).mockResolvedValue('https://s3.com/file1');

        const result = await client.getPresignedUrls(['file1'], 3600);

        expect(mockKnex).toHaveBeenCalledWith('zcc_netapp');
        expect(result).toEqual([{ fileId: 'file1', url: 'https://s3.com/file1' }]);
    });

    it('should handle error if S3 fails to generate URL', async () => {
        (getSignedUrl as jest.Mock).mockRejectedValue(new Error('S3 error'));

        mockQueryBuilder.select.mockResolvedValue([
            { file_id: 'file1', bucket: 'b', key: 'k', etag: 'e' },
        ]);

        await expect(client.getPresignedUrls(['file1'], 3600)).rejects.toThrow(
            'Failed to generate download URL for file file1'
        );
    });


});
