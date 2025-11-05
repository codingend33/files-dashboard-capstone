// src/Modules/Create/create.service.ts
import { Injectable } from '@nestjs/common';
import { v4 as uuid } from 'uuid';
import { CreateMetadataDto } from './DTO/create-file.dto';
import { FilesClient } from './create.client';
import { Express } from 'express';
import { S3UploadResult } from './DTO/types';

@Injectable()
export class FilesService {
  constructor(private readonly filesClient: FilesClient) {}

  /** Store metadata only in zcc_file and zcc_metadata (without uploading the file) */
  async createMetadataOnly(dto: CreateMetadataDto): Promise<string> {
    const id = uuid();
    const name = dto.name ?? 'unnamed-file';

   
    await this.filesClient.insertMetadata(id, { ...dto, name });

    await this.filesClient.insertMetadataRows(id, dto.metadata);
    
    if (dto.signature) {
      await this.filesClient.insertSignatureFile(id, dto.signature);
    }

    if (dto.secondaryFileIds?.length) {
      await this.filesClient.insertSecondaryXref(id, dto.secondaryFileIds);
    }

    return id;
  }

  /** Upload file to S3 and store metadata */
  async createWithObject(
    userId: string,
    file: Express.Multer.File, 
    dto: CreateMetadataDto,
    signatureFile?: Express.Multer.File| undefined,
  ): Promise<string> {
    const id = uuid();
    const s3 = await this.filesClient.uploadToS3(file); 
    const name = dto.name ?? file.originalname;

    await this.filesClient.insertMetadata(id, { ...dto, name });

    await this.filesClient.insertMetadataRows(id, dto.metadata);

    await this.filesClient.insertNetappRow(id, s3);

    if (signatureFile) {
    await this.filesClient.uploadAndInsertSignatureFile(signatureFile, userId);
  }

    if (dto.secondaryFileIds?.length) {
      await this.filesClient.insertSecondaryXref(id, dto.secondaryFileIds);
    }

    return id;
  }
}
