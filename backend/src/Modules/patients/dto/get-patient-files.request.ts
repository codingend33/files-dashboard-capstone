import { ApiHideProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
    IsOptional,
    IsString,
    IsNumber,
    IsIn,
    IsArray,
    Min,
} from 'class-validator';

export class GetPatientFilesDto {

    //patient ID
    @ApiHideProperty()
    @IsString()
    @IsOptional()
    patientId?: string;

    @ApiPropertyOptional({ example: 1, description: 'Page number (≥1)' })
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    @IsOptional()
    page?: number = 1;

    @ApiPropertyOptional({ example: 20, description: 'Page size (≥1)' })
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    @IsOptional()
    pageSize?: number = 20;

    @ApiPropertyOptional({ description: 'Search term (patient_id, file_name, sample_id)' })
    @IsString()
    @IsOptional()
    search?: string;

    //File types
    @ApiPropertyOptional({ type: [String], description: 'File types to filter (e.g. PDF, PNG)' })
    @Transform(({ value }) => {
        if (value == null) return [];
        return Array.isArray(value) ? value : [value];
    })
    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    fileTypes?: string[];

    //data types
    @ApiPropertyOptional({ type: [String], description: 'Data types to filter (e.g. GVCF, SNV)' })
    @IsOptional()
    @Transform(({ value }) => {
        if (value == null) return [];
        return Array.isArray(value) ? value : [value];
    })
    @IsArray()
    @IsString({ each: true })
    dataTypes?: string[];


    @ApiPropertyOptional({ example: 0, description: 'Minimum file size (in bytes)' })
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    @IsOptional()
    fileSizeMin?: number;

    @ApiPropertyOptional({ description: 'Maximum file size (in bytes)' })
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    @IsOptional()
    fileSizeMax?: number;

    //sort by
    @ApiPropertyOptional({
        enum: ['created_date', 'file_size'],
        description: 'Sort by field (created_date first, then file_size)'
    })
    @IsOptional()
    @IsIn(['created_date', 'file_size'])
    sortBy?: 'created_date' | 'file_size';

    //sort order
    @ApiPropertyOptional({
        enum: ['asc', 'desc'],
        description: 'Sort order'
    })
    @IsOptional()
    @IsIn(['asc', 'desc'])
    sortOrder?: 'asc' | 'desc';
}

