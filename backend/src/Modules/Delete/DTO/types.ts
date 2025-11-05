// src/Modules/Delete/DTO/types.ts


export enum DeleteOperationType {
  SOFT_DELETE = 'soft_delete',
  S3_DELETE = 's3_delete', 
  METADATA_DELETE = 'metadata_delete'
}


export enum DeleteStatus {
  SUCCESS = 'success',
  FAILED = 'failed',
  NOT_FOUND = 'not_found',
  ACCESS_DENIED = 'access_denied'
}


export interface S3DeleteResult {
  key: string;
  bucket: string;
  success: boolean;
  timestamp: Date;
  error?: string;
}


export interface FileDeleteRecord {
  fileId: string;
  deleteType: DeleteOperationType;
  status: DeleteStatus;
  timestamp: Date;
  error?: string;
  s3Key?: string;
  s3Bucket?: string;
}


export interface MetadataDeleteResult {
  fileId: string;
  key: string;
  success: boolean;
  previousValue?: string;
  timestamp: Date;
  error?: string;
}


export interface S3FileInfo {
  fileId: string;
  key: string;
  bucket: string;
  etag?: string;
  size?: number;
  lastModified?: Date;
}


export interface DeleteOperationConfig {
  timeout?: number; // 毫秒
  retryAttempts?: number;
  validateBeforeDelete?: boolean;
}


export interface DeleteValidationResult {
  fileId: string;
  exists: boolean;
  hasS3Record: boolean;
  hasMetadata: boolean;
  canDelete: boolean;
  reasons?: string[];
} 