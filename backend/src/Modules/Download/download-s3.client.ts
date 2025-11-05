import { Injectable, Inject } from '@nestjs/common';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Knex } from 'knex';
import { RawPresignedUrl } from './dto/get-download-link.response';

@Injectable()
export class DownloadS3Client {

    private readonly s3: S3Client;

    constructor(@Inject('KNEX_CONNECTION') private readonly knex: Knex) {
        // Initialize S3 client with environment-based configuration.
        this.s3 = new S3Client({
            region: process.env.AWS_REGION,
            endpoint: process.env.AWS_ENDPOINT,
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
            },
            forcePathStyle: true,
        });
    }

    // Queries the `zcc_netapp` table to get S3 object metadata for the given file IDs.
    private async getS3InfoByFileIds(fileIds: string[]): Promise<Array<{
        file_id: string;
        key: string;
        bucket: string;
        etag: string;
    }>> {
        const results = await this.knex('zcc_netapp')
            .whereIn('file_id', fileIds)
            .select('file_id', 'key', 'bucket', 'etag');

        // Reorder results to match input fileId list
        const resultMap = new Map(results.map(item => [item.file_id, item]));
        return fileIds.map(fileId => resultMap.get(fileId)).filter(Boolean) as Array<{
            file_id: string;
            key: string;
            bucket: string;
            etag: string;
        }>;
    }

    // Generates pre-signed download URLs for the given list of file IDs.
    async getPresignedUrls(fileIds: string[], validTime: number = 3600): Promise<RawPresignedUrl[]> {

        const s3InfoList = await this.getS3InfoByFileIds(fileIds);

        const results = await Promise.all(
            s3InfoList.map(async ({ file_id, key, bucket }) => {
                try {
                    const command = new GetObjectCommand({
                        Bucket: bucket,
                        Key: key
                    });

                    const url = await getSignedUrl(this.s3, command, {
                        expiresIn: validTime
                    });

                    return {
                        fileId: file_id,
                        url
                    };
                } catch (error) {
                    console.error(`Failed to generate presigned URL for file ${file_id}:`, error);
                    throw new Error(`Failed to generate download URL for file ${file_id}`);
                }
            })
        );

        return results;
    }
}
