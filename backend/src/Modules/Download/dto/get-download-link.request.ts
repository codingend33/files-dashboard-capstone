/**
 * This file defines the request payload structure used by the `/download-links` API.
 * - Supports filtering by search keyword, file type, data type, and file size range.
 * - Supports sorting by fields such as `created_at` or `file_size`.
 * - Supports both full selection (`allChecked = true`) and partial selection using `selectedPatients`, `selectedFiles`, or `ignoredFiles`.
 */

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsOptional,
    IsString,
    IsNumber,
    IsIn,
    IsArray,
    Min,
    IsBoolean,
    IsObject,
    ValidateNested,
    IsDefined,
} from 'class-validator';

import { Type } from 'class-transformer';

//filter
export class FilterParam {
    @ApiProperty({ required: false, description: 'Search keyword, e.g. patient_id, file_name, sample_id' })
    @IsOptional()
    @IsString()
    search?: string;

    @ApiProperty({ required: false, type: [String], description: 'Data types, e.g. WGS, CNV' })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    dataTypes?: string[];

    @ApiProperty({ required: false, type: [String], description: 'File types, e.g. bam, vcf' })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    fileTypes?: string[];

    @ApiProperty({ required: false, description: 'Minimum file size in bytes' })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    @Min(0)
    fileSizeMin?: number;

    @ApiProperty({ required: false, description: 'Maximum file size in bytes' })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    @Min(0)
    fileSizeMax?: number;

    @ApiProperty({ required: false, description: 'Sort field, e.g. created_at or file_size' })
    @IsOptional()
    @IsString()
    sortBy?: string;

    @ApiProperty({ required: false, enum: ['asc', 'desc'], description: 'Sort order' })
    @IsOptional()
    @IsIn(['asc', 'desc'])
    sortOrder?: 'asc' | 'desc';
}

// Nested object
export class GetDownloadLinkRequestDto {
    @ApiProperty({ description: 'Indicates if all patients are selected' })
    @IsDefined()
    @IsBoolean()
    @Type(() => Boolean)
    allChecked: boolean;

    @ApiPropertyOptional({ type: FilterParam, description: 'Filtering parameters (optional)' })
    @IsOptional()
    @ValidateNested()
    @Type(() => FilterParam)
    filterParam?: FilterParam;

    @ApiPropertyOptional({ type: [String], description: 'List of selected patient IDs (optional)' })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    selectedPatients?: string[];

    @ApiPropertyOptional({
        type: 'object',
        additionalProperties: { type: 'array', items: { type: 'string' } },
        description: 'patient ID:selected file IDs (optional)',
    })
    @IsOptional()
    @IsObject()
    selectedFiles?: Record<string, string[]>;

    @ApiPropertyOptional({
        type: 'object',
        additionalProperties: { type: 'array', items: { type: 'string' } },
        description: 'patient ID:deselected (ignored) file IDs (optional)',
    })
    @IsOptional()
    @IsObject()
    ignoredFiles?: Record<string, string[]>;
}
