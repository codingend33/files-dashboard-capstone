// src/Modules/Update/update.service.ts
import { Injectable } from '@nestjs/common';
import { v4 as uuid } from 'uuid';
import { CreateMetadataDto, ExtendedMetadataDto } from './DTO/update.dto';
import { FilesClient } from './update.client';
import { Express } from 'express';

@Injectable()
export class FilesUpdateService {
  constructor(private readonly filesClient: FilesClient) {}

  /**
   * PATCH: Update the zcc_file and zcc_metadata tables
   */

  async updateMetadataOnly(id: string, dto: CreateMetadataDto): Promise<boolean> {
    const exists = await this.filesClient.fileExists(id);
    if (!exists) return false;

    await this.filesClient.updateFileMetadata(id, dto);

    await this.filesClient.replaceMetadataRows(id, dto.metadata);

    if (dto.secondaryFileIds) {
      await this.filesClient.deleteSecondaryFileXref(id);
      if (dto.secondaryFileIds.length > 0) {
        await this.filesClient.insertSecondaryFileXref(id, dto.secondaryFileIds);
      }
    }

    return true;
  }

  /**
   * PUT: Replace the file and update metadata
   */
  async replaceFileVersion(
  id: string,
  file: Express.Multer.File,
  dto?: ExtendedMetadataDto,
  signatureFile?: Express.Multer.File,
): Promise<boolean> {
    const exists = await this.filesClient.fileExists(id);
    if (!exists) return false;

    const s3 = await this.filesClient.uploadToS3(file);

    const [_, simplifiedType] = file.mimetype.split('/');
    const name = dto?.name ?? file.originalname;
    const size = file.size;
    const type = dto?.type ?? simplifiedType;

    await this.filesClient.updateFileMetadata(id, { ...dto, name, size, type });

    await this.filesClient.updateNetappRow(id, s3);

    if (dto?.metadata) {
      await this.filesClient.replaceMetadataRows(id, dto.metadata);
    }

    if (dto?.signature && signatureFile) {
      await this.filesClient.insertSignatureFile(signatureFile, dto.signature);

    }

    if (dto.secondaryFileIds) {
      await this.filesClient.deleteSecondaryFileXref(id);
      if (dto.secondaryFileIds.length > 0) {
        await this.filesClient.insertSecondaryFileXref(id, dto.secondaryFileIds);
      }
    }

    return true;
    }
}