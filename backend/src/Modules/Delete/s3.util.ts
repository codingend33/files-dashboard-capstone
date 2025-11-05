import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { S3ServiceException } from '@aws-sdk/client-s3';


const bucket = process.env.AWS_BUCKET ?? process.env.AWS_S3_BUCKET;

export const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  endpoint: process.env.AWS_ENDPOINT,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: true, 
});

export async function deleteS3Object(key: string): Promise<void> {
  if (!bucket) {
    throw new Error('Missing required AWS configuration: AWS_BUCKET or AWS_S3_BUCKET');
  }


  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    throw new Error('Missing required AWS credentials: AWS_ACCESS_KEY_ID or AWS_SECRET_ACCESS_KEY');
  }

  if (!process.env.AWS_REGION) {
    throw new Error('Missing required AWS configuration: AWS_REGION');
  }

  try {
    const command = new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    });
    
    console.log(`Attempting to delete S3 object: ${key} from bucket: ${bucket}`);
    await s3Client.send(command);
    console.log(`✅ Successfully deleted S3 object: ${key} from bucket: ${bucket}`);
  } catch (error) {
    console.error(`❌ Failed to delete S3 object: ${key} from bucket: ${bucket}`, error);
    

    if (error instanceof S3ServiceException) {
      switch (error.name) {
        case 'AccessDenied':
          throw new Error(
            `S3 Access Denied: Insufficient permissions to delete object '${key}' from bucket '${bucket}'. ` +
            `Please check: 1) AWS credentials are correct, 2) IAM user/role has 's3:DeleteObject' permission, ` +
            `3) Bucket policy allows delete operations, 4) Object exists and you own it. ` +
            `Error details: ${error.message}`
          );
        
        case 'NoSuchBucket':
          throw new Error(
            `S3 Bucket Not Found: Bucket '${bucket}' does not exist or is not accessible. ` +
            `Please verify the bucket name and your access permissions. Error details: ${error.message}`
          );
        
        case 'NoSuchKey':

          console.warn(`⚠️ Object '${key}' not found in bucket '${bucket}', but this might be expected`);
          return;
        
        case 'InvalidBucketName':
          throw new Error(
            `S3 Invalid Bucket Name: Bucket name '${bucket}' is invalid. ` +
            `Please check the AWS_BUCKET environment variable. Error details: ${error.message}`
          );
        
        case 'SignatureDoesNotMatch':
          throw new Error(
            `S3 Authentication Failed: AWS signature verification failed. ` +
            `Please check your AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY. Error details: ${error.message}`
          );
        
        case 'InvalidAccessKeyId':
          throw new Error(
            `S3 Invalid Access Key: AWS_ACCESS_KEY_ID is invalid or has been disabled. ` +
            `Please verify your AWS credentials. Error details: ${error.message}`
          );
        
        case 'TokenRefreshRequired':
          throw new Error(
            `S3 Token Expired: AWS credentials token has expired. ` +
            `Please refresh your credentials. Error details: ${error.message}`
          );
        
        default:
          throw new Error(
            `S3 Service Error [${error.name}]: ${error.message}. ` +
            `Bucket: ${bucket}, Key: ${key}, StatusCode: ${error.$metadata?.httpStatusCode || 'unknown'}`
          );
      }
    }

    if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      throw new Error(
        `S3 Connection Failed: Cannot connect to S3 endpoint. ` +
        `Please check: 1) Network connectivity, 2) AWS_ENDPOINT configuration (${process.env.AWS_ENDPOINT || 'default'}), ` +
        `3) AWS_REGION setting (${process.env.AWS_REGION}). Error: ${error.message}`
      );
    }
    

    throw new Error(
      `S3 deletion failed for key: ${key} in bucket: ${bucket}. ` +
      `Region: ${process.env.AWS_REGION}, Endpoint: ${process.env.AWS_ENDPOINT || 'default'}. ` +
      `Error: ${error.message || error.toString()}`
    );
  }
} 