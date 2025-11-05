import { Controller, Delete, Param, Query } from '@nestjs/common';
import { DeleteService } from 'src/Modules/Delete/Delete.service';
import { ApiTags, ApiOperation, ApiParam, ApiResponse, ApiQuery } from '@nestjs/swagger';

@ApiTags('files')
@Controller('DELETE/files')
export class DeleteController {
  constructor(
    private readonly deleteService: DeleteService,
  ) {}

  @Delete(':fileId')
  @ApiOperation({ 
    summary: 'Soft delete a file', 
    description: 'Soft delete a file by setting deleted_at timestamp. Supports both zcc_file and zcc_signature_file tables.' 
  })
  @ApiParam({ name: 'fileId', description: 'The UUID of the file to delete (can be from zcc_file or zcc_signature_file table)', type: 'string' })
  @ApiResponse({ status: 200, description: 'File successfully deleted' })
  @ApiResponse({ status: 404, description: 'File not found or already deleted in both tables' })
  async softDeleteFile(@Param('fileId') fileId: string): Promise<{ success: boolean; message: string }> {
    const result = await this.deleteService.softDeleteFile(fileId);
    return {
      success: true,
      message: `File with ID ${fileId} has been deleted successfully`,
    };
  }

  @Delete(':fileId/s3')
  @ApiOperation({ summary: 'Delete S3 file record', description: 'Delete S3 file record from zcc_netapp table' })
  @ApiParam({ name: 'fileId', description: 'The UUID of the file to delete S3 record', type: 'string' })
  @ApiResponse({ status: 200, description: 'S3 file record successfully deleted' })
  @ApiResponse({ status: 404, description: 'S3 file record not found' })
  async deleteS3FileRecord(@Param('fileId') fileId: string): Promise<{ success: boolean; message: string }> {
    const result = await this.deleteService.deleteS3FileRecord(fileId);
    return {
      success: true,
      message: `S3 file with ID ${fileId} has been deleted successfully`,
    };
  }

  @Delete(':fileId/metadata')
  @ApiOperation({ summary: 'Hard delete metadata', description: 'Hard delete specific metadata record from zcc_metadata table' })
  @ApiParam({ name: 'fileId', description: 'The UUID of the file to delete metadata record', type: 'string' })
  @ApiQuery({ name: 'key', description: 'The metadata key to delete', type: 'string', required: true })
  @ApiResponse({ status: 200, description: 'Metadata record successfully deleted' })
  @ApiResponse({ status: 404, description: 'Metadata record not found' })
  async deleteMetadata(@Param('fileId') fileId: string, @Query('key') key: string): Promise<{ success: boolean; message: string }> {
    const result = await this.deleteService.deleteMetadata(fileId, key);
    return {
      success: true,
      message: `Metadata record with key '${key}' for file ID ${fileId} has been deleted successfully`,
    };
  }
} 