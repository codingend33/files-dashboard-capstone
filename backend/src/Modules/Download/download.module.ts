import { Module } from '@nestjs/common';
import { DownloadController } from './download.controller';
import { DownloadService } from './download.service';
import { DownloadDbClient } from './download-db.client';
import { DownloadS3Client } from './download-s3.client';

@Module({
    controllers: [DownloadController],
    providers: [DownloadService, DownloadDbClient, DownloadS3Client],
    exports: [DownloadService],
})
export class DownloadModule { }
