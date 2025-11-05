// src/Modules/Create/DTO/create-file.dto.ts
import { IsString, IsNumber, IsOptional, IsObject, IsArray, ValidateNested } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

// console.log('✅ DTO loaded with SignatureFileDto');

/** 1. Signature File DTO */
export class SignatureFileDto {
  @ApiPropertyOptional({ description: 'Signature file name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Signature file type' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ description: 'Signature file MD5 checksum' })
  @IsOptional()
  @IsString()
  md5?: string;

  @ApiPropertyOptional({ description: 'Signature user ID' })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiPropertyOptional({ description: 'NetApp storage key' })
  @IsOptional()
  @IsString()
  netappKey?: string;

  @ApiPropertyOptional({ description: 'NetApp stoarge bucket' })
  @IsOptional()
  @IsString()
  netappBucket?: string;

  @ApiPropertyOptional({ description: 'NetApp storage etag' })
  @IsOptional()
  @IsString()
  netappEtag?: string;

  @IsOptional()
  file?: Express.Multer.File;
}

/** 2. Create Metadata DTO */
export class CreateMetadataDto {
  @ApiPropertyOptional({ description: 'File name (if not provided, the uploaded file name will be used)' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'File size (if not provided, it will be retrieved automatically)' })
  @IsOptional()
  @IsNumber()
  size?: number;

  @ApiPropertyOptional({ description: 'File type (if not provided, it will be retrieved automatically)' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ description: 'MD5' })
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

  /** ✅ 2. 签名文件 */
  @ApiPropertyOptional({
    description: 'Signature file information',
    type: () => SignatureFileDto,
    example: {
      name: 'sig.json',
      type: 'json',
      md5: 'sig-md5',
      userId: 'user-001',
      netappKey: 'sig/path.json',
      netappBucket: 'bucket-xyz',
      netappEtag: 'etag-value'
    }
  })

  @IsOptional()
  @ValidateNested()
  @Type(() => SignatureFileDto)
  signature?: SignatureFileDto;

  /** 3. List of secondary file IDs */
  @ApiPropertyOptional({
    description: 'Secondary file IDs (optional)',
    example: ['uuid-1', 'uuid-2'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  secondaryFileIds?: string[];
}

