// src/files/files.client.ts
import { Injectable, Inject, InternalServerErrorException } from '@nestjs/common';
import { Knex } from 'knex';
import { CreateMetadataDto } from './DTO/create-file.dto';
import { Express } from 'express';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuid } from 'uuid';
import { S3UploadResult } from './DTO/types';

@Injectable()
export class FilesClient {

  constructor(@Inject('KNEX_CONNECTION') private readonly knex: Knex) { }

  /** S3 bucket name */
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

  /** Upload file to S3 */
  async uploadToS3(file: Express.Multer.File): Promise<S3UploadResult> {
    const bucket = this.bucket;
    if (!bucket) throw new Error(' Missing required AWS configuration');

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


  /** Insert metadata into zcc_file */
  async insertMetadata(
    id: string,
    dto: CreateMetadataDto,
  ): Promise<void> {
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
        is_hidden: false,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null,
      });
    } catch (err) {
      throw new InternalServerErrorException('Insertion into zcc_file failed', { cause: err });
    }
  }


  /** Insert metadata rows into zcc_metadata */
  async insertMetadataRows(
    fileId: string,
    metadata: Record<string, string> | undefined,
  ): Promise<void> {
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
      throw new InternalServerErrorException('Insertion into zcc_metadata failed', { cause: err });
    }
  }


  /** Insert NetApp row */
  async insertNetappRow(id: string, s3: S3UploadResult): Promise<void> {
    await this.knex('zcc_netapp').insert({
      file_id: id,
      key: s3.key,
      bucket: s3.bucket,
      etag: s3.etag,
    });
  }

  async uploadAndInsertSignatureFile(
    signatureFile: Express.Multer.File,
    userId: string,
  ): Promise<void> {
    if (!signatureFile) return;

    // Step 1: Upload the signature file to S3
    const s3Result = await this.uploadToS3(signatureFile);

    // Step 2: Insert the signature file record into zcc_signature_file
    await this.insertSignatureFile('', {
      name: signatureFile.originalname,
      type: signatureFile.mimetype,
      userId,
      netappKey: s3Result.key,
      netappBucket: s3Result.bucket,
      netappEtag: s3Result.etag,
    });
  }


  /** Insert signature file record */
  async insertSignatureFile(
    primaryFileId: string,
    sig: {
      name?: string;
      type?: string;
      md5?: string;
      userId?: string;
      netappKey?: string;
      netappBucket?: string;
      netappEtag?: string;
    },
  ) {
    await this.knex('zcc_signature_file').insert({
      id: uuid(),
      name: sig.name,
      type: sig.type,
      md5: sig.md5,
      user_id: sig.userId,
      netapp_key: sig.netappKey,
      netapp_bucket: sig.netappBucket,
      netapp_etag: sig.netappEtag,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
    });
  }


  /** Insert zcc_secondary_file_xref  */
  async insertSecondaryXref(primaryFileId: string, secondaryIds: string[]) {
    const rows = secondaryIds.map((sid) => ({
      primary_file_id: primaryFileId,
      secondary_file_id: sid,
    }));

    await this.knex('zcc_secondary_file_xref').insert(rows);
  }
}
