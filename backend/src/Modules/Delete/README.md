# Delete Module

## Overview

The Delete module provides comprehensive file deletion functionality including soft delete, S3 storage deletion, and metadata removal. Built with NestJS architecture and integrated with AWS S3 storage services.

## Features

- **Soft Delete** - Recoverable file deletion using timestamps
- **S3 Integration** - Complete S3 file deletion with AWS and private cloud support  
- **Metadata Management** - Precise deletion of specific metadata key-value pairs
- **Type Safety** - Full TypeScript support with DTOs
- **Error Handling** - Enhanced error diagnostics and handling

## API Endpoints

### 1. Soft Delete File
```http
DELETE /DELETE/files/:fileId
```
Soft deletes a file by setting `deleted_at` timestamp. Supports both `zcc_file` and `zcc_signature_file` tables.

**Response:**
```json
{
  "success": true,
  "data": {
    "success": true,
    "message": "File with ID a1b2c3d4-e5f6-7890-abcd-ef1234567890 has been deleted successfully"
  }
}
```

### 2. Delete S3 File Record
```http
DELETE /DELETE/files/:fileId/s3
```
Deletes the actual file from S3 storage and removes the database record.

**Process:**
1. Query `zcc_netapp` table for S3 key
2. Delete actual file from S3 storage
3. Remove database storage record

### 3. Delete Metadata
```http
DELETE /DELETE/files/:fileId/metadata?key=platform
```
Hard deletes specific metadata record from `zcc_metadata` table.

**Parameters:**
- `fileId` (path): File UUID
- `key` (query): Metadata key to delete

## File Structure

```
src/Modules/Delete/
├── DTO/                     # Data Transfer Objects
│   ├── delete.dto.ts       # DTO class definitions
│   ├── types.ts            # Type interfaces
│   └── index.ts            # Unified exports
├── Delete.controller.ts    # HTTP controller
├── Delete.service.ts       # Business logic
├── Delete.client.ts        # Database operations
├── Delete.module.ts        # NestJS module config
├── s3.util.ts             # S3 operations utility
└── README.md              # Documentation
```

## S3 Configuration

### Environment Variables
```bash
# Required
AWS_REGION=us-east-1
AWS_BUCKET=your-bucket-name
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key

# Optional (for local MinIO)
AWS_ENDPOINT=http://localhost:9000
```

### Supported S3 Services
- AWS S3 Standard
- Local MinIO development
- Private cloud S3-compatible services
- Custom endpoint configuration

## Usage Examples

### Soft Delete File
```bash
curl -X DELETE \
  http://localhost:3001/DELETE/files/a1b2c3d4-e5f6-7890-abcd-ef1234567890 \
  -H "Content-Type: application/json"
```

### Delete S3 File
```bash
curl -X DELETE \
  http://localhost:3001/DELETE/files/a1b2c3d4-e5f6-7890-abcd-ef1234567890/s3 \
  -H "Content-Type: application/json"
```

### Delete Metadata
```bash
curl -X DELETE \
  "http://localhost:3001/DELETE/files/a1b2c3d4-e5f6-7890-abcd-ef1234567890/metadata?key=platform" \
  -H "Content-Type: application/json"
```

### TypeScript Usage
```typescript
import { DeleteService } from './Delete';

constructor(private readonly deleteService: DeleteService) {}

async deleteFile(fileId: string) {
  try {
    const result = await this.deleteService.softDeleteFile(fileId);
    console.log('File deleted successfully');
  } catch (error) {
    console.error('Delete failed:', error.message);
  }
}
```

## Error Handling

### Common S3 Errors
| Error | Description | Solution |
|-------|-------------|----------|
| `AccessDenied` | Insufficient permissions | Check IAM permissions and bucket policy |
| `NoSuchBucket` | Bucket not found | Verify bucket name and access |
| `NoSuchKey` | Object not found | Treated as successful deletion |
| `InvalidAccessKeyId` | Invalid credentials | Check AWS access key configuration |

### Error Response Format
```json
{
  "success": false,
  "statusCode": 404,
  "message": "S3 file with ID xxx not found",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/DELETE/files/xxx/s3"
}
```

## Development

### Adding New Delete Types
1. Update `DeleteOperationType` enum
2. Implement service method
3. Add controller endpoint
4. Update DTOs if needed

### Testing
```typescript
describe('DeleteService', () => {
  it('should soft delete file successfully', async () => {
    const result = await deleteService.softDeleteFile('test-uuid');
    expect(result).toBe(true);
  });
});
```

## Dependencies

- NestJS framework
- AWS SDK for JavaScript
- Knex.js for database operations
- class-validator for validation 