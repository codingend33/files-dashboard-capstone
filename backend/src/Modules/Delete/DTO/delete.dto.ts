// src/Modules/Delete/DTO/delete.dto.ts
import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';


export class DeleteResponseDto {
  @ApiProperty({ 
    description: 'Operation success status',
    example: true
  })
  success: boolean;

  @ApiProperty({ 
    description: 'Response message',
    example: 'File with ID a1b2c3d4-e5f6-7890-abcd-ef1234567890 has been deleted successfully'
  })
  message: string;

  @ApiPropertyOptional({ 
    description: 'Deleted file ID',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
  })
  @IsOptional()
  fileId?: string;

  @ApiPropertyOptional({ 
    description: 'Operation timestamp',
    example: '2024-01-15T10:30:00.000Z'
  })
  @IsOptional()
  timestamp?: string;
}


export class SoftDeleteFileParamsDto {
  @ApiProperty({ 
    description: 'File ID to be soft deleted (supports both zcc_file and zcc_signature_file)',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
  })
  @IsString()
  fileId: string;
}


export class DeleteS3FileParamsDto {
  @ApiProperty({ 
    description: 'File ID whose S3 record should be deleted',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
  })
  @IsString()
  fileId: string;
}


export class DeleteMetadataParamsDto {
  @ApiProperty({ 
    description: 'File ID whose metadata should be deleted',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
  })
  @IsString()
  fileId: string;
}


export class DeleteMetadataQueryDto {
  @ApiProperty({ 
    description: 'Metadata key to be deleted',
    example: 'platform'
  })
  @IsString()
  key: string;
} 