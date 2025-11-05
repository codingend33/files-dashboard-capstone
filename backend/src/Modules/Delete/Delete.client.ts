import { Inject, Injectable } from '@nestjs/common';
import { Knex } from 'knex';
import { KNEX_CONNECTION } from 'src/Modules/Knex/constants';
import { DomainError, DomainErrorKey } from 'src/Errors/Domain.error';

@Injectable()
export class DeleteClient {
  constructor(
    @Inject(KNEX_CONNECTION) private readonly knex: Knex,
  ) {}

  async softDeleteFile(fileId: string): Promise<boolean> {
    try {
      // Check if the file exists in zcc_file table
      const fileExists = await this.knex('zcc_file')
        .where('id', fileId)
        .whereNull('deleted_at')
        .first();

      // Check if the file exists in zcc_signature_file table
      const signatureFileExists = await this.knex('zcc_signature_file')
        .where('id', fileId)
        .whereNull('deleted_at')
        .first();

      // If the file does not exist in both tables, throw an error
      if (!fileExists && !signatureFileExists) {
        throw new DomainError(`File with ID ${fileId} not found `, DomainErrorKey.NOT_FOUND);
      }

      let updateCount = 0;

      // If exists in zcc_file table, perform soft delete
      if (fileExists) {
        const fileResult = await this.knex('zcc_file')
          .where('id', fileId)
          .update({
            deleted_at: this.knex.fn.now(),
            updated_at: this.knex.fn.now(),
          });
        updateCount += fileResult;
      }

      // If exists in zcc_signature_file table, perform soft delete
      if (signatureFileExists) {
        const signatureResult = await this.knex('zcc_signature_file')
          .where('id', fileId)
          .update({
            deleted_at: this.knex.fn.now(),
            updated_at: this.knex.fn.now(),
          });
        updateCount += signatureResult;
      }

      return updateCount > 0;
    } catch (error) {
      // If already DomainError, rethrow
      if (error instanceof DomainError) {
        throw error;
      }
      // Otherwise, wrap as internal error
      throw new DomainError(`Database error during soft delete: ${error.message}`, DomainErrorKey.INTERNAL);
    }
  }

  async deleteS3FileRecord(fileId: string): Promise<boolean> {
    try {
      // Check if S3 file record exists
      const s3RecordExists = await this.knex('zcc_netapp')
        .where('file_id', fileId)
        .first();

      if (!s3RecordExists) {
        throw new DomainError(`S3 file with ID ${fileId} not found`, DomainErrorKey.NOT_FOUND);
      }

      // Delete S3 file record
      const result = await this.knex('zcc_netapp')
        .where('file_id', fileId)
        .del();

      return result > 0;
    } catch (error) {
      // If already DomainError, rethrow
      if (error instanceof DomainError) {
        throw error;
      }
      // Otherwise, wrap as internal error
      throw new DomainError(`Database error during S3 file record deletion: ${error.message}`, DomainErrorKey.INTERNAL);
    }
  }

  async deleteMetadata(fileId: string, key: string): Promise<boolean> {
    try {
      // Check if metadata record exists
      const metadataExists = await this.knex('zcc_metadata')
        .where('file_id', fileId)
        .where('key', key)
        .first();

      if (!metadataExists) {
        throw new DomainError(`Metadata record with key '${key}' for file ID ${fileId} not found`, DomainErrorKey.NOT_FOUND);
      }

      // Hard delete the specified metadata record
      const result = await this.knex('zcc_metadata')
        .where('file_id', fileId)
        .where('key', key)
        .del();

      return result > 0;
    } catch (error) {
      // If already DomainError, rethrow
      if (error instanceof DomainError) {
        throw error;
      }
      // Otherwise, wrap as internal error
      throw new DomainError(`Database error during metadata deletion: ${error.message}`, DomainErrorKey.INTERNAL);
    }
  }

  async getS3FileRecord(fileId: string): Promise<{ key: string } | null> {
    try {
      const record = await this.knex('zcc_netapp')
        .where('file_id', fileId)
        .first();
      if (!record) return null;
      // Compatible with field name 'key' or 'object_key'
      return { key: record.key || record.object_key };
    } catch (error) {
      throw new DomainError(`Database error during S3 file record query: ${error.message}`, DomainErrorKey.INTERNAL);
    }
  }
} 