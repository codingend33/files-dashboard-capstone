export interface S3UploadResult {
  key: string;
  bucket: string;
  etag: string;
  url: string;
}