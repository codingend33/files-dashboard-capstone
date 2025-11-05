import { Injectable, Inject, InternalServerErrorException } from '@nestjs/common';
import { Knex } from 'knex';
import { CreateMetadataDto } from './DTO/update.dto';
import { Express } from 'express';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuid } from 'uuid';
import { S3UploadResult } from './DTO/types';

@Injectable()
export class FilesClient {

  constructor(@Inject('KNEX_CONNECTION') private readonly knex: Knex) { }

  private readonly bucket = process.env.AWS_BUCKET ?? process.env.AWS_S3_BUCKET;
  private readonly s3 = new S3Client({
    region: process.env.AWS_REGION,
    endpoint: process.env.AWS_ENDPOINT,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
    forcePathStyle: true,
  });

  async uploadToS3(file: Express.Multer.File): Promise<S3UploadResult> {
    const bucket = this.bucket;
    if (!bucket) throw new Error('Missing required AWS configuration');

    const key = `9900-T18A-ALMOND/${uuid()}-${file.originalname}`;
    const endpoint = process.env.AWS_ENDPOINT?.replace(/\/$/, '');
    const url = endpoint
      ? `${endpoint}/${bucket}/${key}`
      : `https://${bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

    try {
      const result = await this.s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        })
      );

      const etag = result.ETag;
      if (!etag) {
        console.warn(`Upload succeeded but returned empty ETag. File: ${file.originalname}`);
      }

      return {
        key,
        bucket,
        etag: (result.ETag ?? '').replace(/"/g, ''),
        url,
      };
    } catch (err) {
      console.error('S3 upload failed:', err);
      throw new InternalServerErrorException(
        `S3 upload failed: file name ${file.originalname}，Bucket: ${bucket}, Key: ${key}`,
        { cause: err }
      );
    }
  }

  async insertMetadata(id: string, dto: CreateMetadataDto): Promise<void> {
    try {
      await this.knex('zcc_file').insert({
        id,
        name: dto.name,
        size: dto.size,
        type: dto.type,
        md5: dto.md5 ?? null,
        ref_genome: dto.refGenome ?? null,
        patient_id: dto.patientId ?? null,
        biosample_id: dto.biosampleId ?? null,
        created_at: new Date(),
      });
    } catch (err) {
      throw new InternalServerErrorException('Failed to insert into zcc_file', { cause: err });
    }
  }

  async insertMetadataRows(fileId: string, metadata?: Record<string, string>): Promise<void> {
    if (!metadata) return;

    const rows = Object.entries(metadata).map(([key, value]) => ({
      file_id: fileId,
      key,
      value,
    }));

    try {
      if (rows.length) {
        await this.knex('zcc_metadata').insert(rows);
      }
    } catch (err) {
      throw new InternalServerErrorException('Failed to insert into zcc_metadata', { cause: err });
    }
  }

  async insertNetappRow(id: string, s3: S3UploadResult): Promise<void> {
    await this.knex('zcc_netapp').insert({
      file_id: id,
      key: s3.key,
      bucket: s3.bucket,
      etag: s3.etag,
    });
  }

  async fileExists(id: string): Promise<boolean> {
    const result = await this.knex('zcc_file').where({ id }).first();
    return !!result;
  }

  async updateFileMetadata(
    id: string,
    dto: Partial<CreateMetadataDto> = {},
    newSize?: number,
  ): Promise<void> {
    const update = {
      ...(dto.name && { name: dto.name }),
      ...(newSize ? { size: newSize } : dto.size ? { size: dto.size } : {}),
      ...(dto.type && { type: dto.type }),
      md5: dto.md5 ?? null,
      ref_genome: dto.refGenome ?? null,
      patient_id: dto.patientId ?? null,
      biosample_id: dto.biosampleId ?? null,
      updated_at: new Date(),
    };

    await this.knex('zcc_file').where({ id }).update(update);
  }

  async replaceMetadataRows(id: string, metadata: Record<string, string>): Promise<void> {
    try {
      await this.knex('zcc_metadata').where({ file_id: id }).del();
      const rows = Object.entries(metadata).map(([key, value]) => ({
        file_id: id,
        key,
        value,
      }));
      await this.knex('zcc_metadata').insert(rows);
    } catch (err) {
      throw new InternalServerErrorException('Failed to replace metadata', { cause: err });
    }
  }

  async updateNetappRow(id: string, s3: S3UploadResult): Promise<void> {
    await this.knex('zcc_netapp')
      .where({ file_id: id })
      .update({
        key: s3.key,
        bucket: s3.bucket,
        etag: s3.etag,
      });
  }

  // Insert signature file record
  async insertSignatureFile(
    file: Express.Multer.File,
    info: {
      name?: string;
      type?: string;
      md5?: string;
      userId?: string;
      netapp_key?: string;
      netapp_bucket?: string;
      netapp_etag?: string;
    }
  ): Promise<void> {
    const id = uuid();
    const s3 = await this.uploadToS3(file);
    try {
      await this.knex('zcc_signature_file').insert({
        id,
        name: info.name ?? file.originalname,
        type: info.type ?? file.mimetype,
        md5: info.md5 ?? null,
        user_id: info.userId,
        netapp_key: s3.key,
        netapp_bucket: s3.bucket,
        netapp_etag: s3.etag,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null,
      });
    } catch (err) {
      console.error('Failed to insert signature file:', err);
      throw new InternalServerErrorException('Failed to insert signature file:', { cause: err });
    }
  }

  // Insert secondary file xref
  async insertSecondaryFileXref(
    primaryFileId: string,
    secondaryFileIds: string[],
  ): Promise<void> {
    const rows = secondaryFileIds.map((secondaryId) => ({
      primary_file_id: primaryFileId,
      secondary_file_id: secondaryId,
    }));

    try {
      await this.knex('zcc_secondary_file_xref')
        .where({ primary_file_id: primaryFileId })
        .del();
      await this.knex('zcc_secondary_file_xref').insert(rows);
    } catch (err) {
      throw new InternalServerErrorException('Failed to insert into SecondaryFileXref', { cause: err });
    }
  }

  // Delete all secondary file xref for a primary file
  async deleteSecondaryFileXref(primaryId: string): Promise<void> {
    await this.knex('zcc_secondary_file_xref')
      .where({ primary_file_id: primaryId })
      .del();
  }


}
