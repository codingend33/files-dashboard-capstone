// src/Modules/Update/DTO/update.dto.ts
import { IsString, IsNumber, IsOptional, IsObject, IsArray, ValidateNested } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

// Signature File DTO
class SignatureFileDto {
  @ApiPropertyOptional({ description: 'Signature file name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Signature file type' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ description: 'Signature file md5' })
  @IsOptional()
  @IsString()
  md5?: string;

  @ApiPropertyOptional({ description: 'userId' })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiPropertyOptional({ description: 'NetApp file path key' })
  @IsOptional()
  @IsString()
  netappKey?: string;

  @ApiPropertyOptional({ description: 'NetApp bucket' })
  @IsOptional()
  @IsString()
  netappBucket?: string;

  @ApiPropertyOptional({ description: 'NetApp ETag' })
  @IsOptional()
  @IsString()
  netappEtag?: string;
}

// Create Metadata DTO
export class CreateMetadataDto {
  @ApiPropertyOptional({ description: 'File name (automatically extracted from the uploaded file)' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'File size (automatically extracted from the uploaded file)' })
  @IsOptional()
  @IsNumber()
  size?: number;

  @ApiPropertyOptional({ description: 'File type (automatically extracted from the uploaded file)' })
  @IsOptional()
  @IsString()
  type?: string;

  /** 选填 */
  @ApiPropertyOptional({ description: 'MD5 checksum' })
  @IsOptional()
  @IsString()
  md5?: string;

  @ApiPropertyOptional({ description: 'Reference genome' })
  @IsOptional()
  @IsString()
  refGenome?: string;

  @ApiPropertyOptional({ description: 'Patient ID' })
  @IsOptional()
  @IsString()
  patientId?: string;

  @ApiPropertyOptional({ description: 'Biosample ID' })
  @IsOptional()
  @IsString()
  biosampleId?: string;

 @ApiPropertyOptional({
    description: 'Other metadata (key-value pairs)',
    example: {
      platform: 'Illumina',
      lane: 'L001',
      source: 'blood',
    },
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, string>;
  
  /** Signature file information */
  @ApiPropertyOptional({ type: SignatureFileDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => SignatureFileDto)
  signature?: SignatureFileDto;

  /** Secondary file IDs */
  @ApiPropertyOptional({ description: 'List of secondary file IDs, e.g., [uuid-1, uuid-2]' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  secondaryFileIds?: string[];
}


export type ExtendedMetadataDto = CreateMetadataDto & {
  signature?: SignatureFileDto;
  secondaryFileIds?: string[];
};

export class PatchMetadataDto {
  @ApiPropertyOptional({ description: ' file name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: ' file size' })
  @IsOptional()
  @IsNumber()
  size?: number;

  @ApiPropertyOptional({ description: ' file type' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ description: 'MD5 checksum' })
  @IsOptional()
  @IsString()
  md5?: string;

  @ApiPropertyOptional({ description: 'Reference genome' })
  @IsOptional()
  @IsString()
  refGenome?: string;

  @ApiPropertyOptional({ description: 'Patient ID' })
  @IsOptional()
  @IsString()
  patientId?: string;

  @ApiPropertyOptional({ description: 'Biosample ID' })
  @IsOptional()
  @IsString()
  biosampleId?: string;

  @ApiPropertyOptional({
    description: 'Other metadata (key-value pairs)',
    example: {
      platform: 'Illumina',
      lane: 'L001',
      source: 'blood',
    },
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, string>;

  @ApiPropertyOptional({ description: 'List of secondary file IDs, e.g., [uuid-1, uuid-2]' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  secondaryFileIds?: string[];
}
