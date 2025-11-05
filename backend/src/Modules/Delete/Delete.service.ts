import { Injectable } from '@nestjs/common';
import { DeleteClient } from 'src/Modules/Delete/Delete.client';
import { DomainError } from 'src/Errors/Domain.error';
import { DomainErrorKey } from 'src/Errors/Domain.error';
import { deleteS3Object } from 'src/Modules/Delete/s3.util';

@Injectable()
export class DeleteService {
  constructor(
    private readonly deleteClient: DeleteClient,
  ) {}

  async softDeleteFile(fileId: string): Promise<boolean> {
    try {
      const result = await this.deleteClient.softDeleteFile(fileId);
      return result;
    } catch (error) { 
      if (error instanceof DomainError) {
        throw error;
      }
      // Otherwise, wrap as general error
      throw new Error(`Failed to delete file with ID ${fileId}: ${error.message}`);
    }
  }

  async deleteS3FileRecord(fileId: string): Promise<boolean> {
    try {
      // Query S3 file key
      const s3Record = await this.deleteClient.getS3FileRecord(fileId);
      if (!s3Record || !s3Record.key) {
        // Explicitly throw an error message containing 'not found'
        throw new DomainError(`S3 file with ID ${fileId} not found`, DomainErrorKey.NOT_FOUND);
      }
      // Delete S3 object first
      await deleteS3Object(s3Record.key);
      // Then delete the database record
      const result = await this.deleteClient.deleteS3FileRecord(fileId);
      return result;
    } catch (error) { 
      if (error instanceof DomainError) {
        throw error;
      }
      // Otherwise, wrap as general error
      throw new Error(`Failed to delete S3 file record with ID ${fileId}: ${error.message}`);
    }
  }

  async deleteMetadata(fileId: string, key: string): Promise<boolean> {
    try {
      const result = await this.deleteClient.deleteMetadata(fileId, key);
      return result;
    } catch (error) { 
      if (error instanceof DomainError) {
        throw error;
      }
      // Otherwise, wrap as general error
      throw new Error(`Failed to delete metadata record with key '${key}' for file ID ${fileId}: ${error.message}`);
    }
  }
} 