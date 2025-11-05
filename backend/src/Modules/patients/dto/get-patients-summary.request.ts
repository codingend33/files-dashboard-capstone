/**
 * This DTO handles query parameters for the GET /files/summary endpoint.
 * 
 * Responsibilities:
 * - Convert incoming query string values to appropriate types (e.g., convert "page" to number).
 * - Validate incoming fields (e.g., "page" must be ≥ 1, "sortOrder" must be 'asc' or 'desc').
 * 
 * Validation decorators (runtime validation):
 * - IsOptional(): Marks a field as optional.
 * - IsString(): Ensures the field is a string.
 * - IsNumber(): Ensures the field is a number.
 * - IsIn([...]): Ensures the field value is within an allowed set.
 * - IsArray(): Ensures the field is an array.
 * - Min(n): Ensures the number is at least n.
 * 
 * Swagger decorators (API documentation):
 * - @ApiPropertyOptional: Marks the field as optional and describes it in the Swagger UI.
 * 
 * Transform:
 * - Used to convert query values (e.g., a comma-separated string to an array).
 * - Type(): Converts strings to numbers because HTTP query params are always strings.
 */


import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
    IsOptional,
    IsString,
    IsNumber,
    IsIn,
    IsArray,
    Min,
} from 'class-validator';

import { Type } from 'class-transformer';

export class GetPatientsSummaryDto {

    //page
    @ApiPropertyOptional({ example: 1, description: 'Page number (≥1)' })
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    page: number = 1;

    //page size
    @ApiPropertyOptional({ example: 20, description: 'Page size (≥1)' })
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    pageSize: number = 20;

    /**
     * Search keyword (supports fields like patient_id, file_name, sample_id).
     * - @IsOptional() allows the field to be omitted.
     * - @IsString() ensures the value is a string if provided.
     * Note:
     *   - "search?: string" only works at compile-time.
     *   - To enable runtime validation, always combine @IsOptional() with @IsString().
     */
    @ApiPropertyOptional({ description: 'Search term (patient_id, file_name, sample_id)' })
    @IsOptional()
    @IsString()
    search?: string;

    /**
     * Filter by file types.
     * - Accepts an array of strings, e.g., ['PDF', 'PNG'].
     * - If a single value is passed (e.g., 'PDF'), it will be converted to ['PDF'].
     */
    @ApiPropertyOptional({ type: [String], description: 'File types to filter (e.g. PDF, PNG)' })
    @IsOptional()
    @Transform(({ value }) => {
        if (value == null) return [];
        return Array.isArray(value) ? value : [value];
    })
    @IsArray()
    @IsString({ each: true })
    fileTypes?: string[];

    //datatypes
    @ApiPropertyOptional({ type: [String], description: 'Data types to filter (e.g. GVCF, SNV)' })
    @IsOptional()
    @Transform(({ value }) => {
        if (value == null) return [];
        return Array.isArray(value) ? value : [value];
    })
    @IsArray()
    @IsString({ each: true })
    dataTypes?: string[];

    //file size min
    @ApiPropertyOptional({ description: 'Minimum file size (in bytes)' })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    fileSizeMin?: number;

    //file size max
    @ApiPropertyOptional({ description: 'Maximum file size (in bytes)' })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    fileSizeMax?: number;

    //sort by
    @ApiPropertyOptional({
        enum: ['created_date', 'total_size'],
        description: 'Sort by field (created_date first, then total_size)'
    })
    @IsOptional()
    @IsIn(['created_date', 'total_size'])
    sortBy?: 'created_date' | 'total_size';

    //sort order
    @ApiPropertyOptional({
        enum: ['asc', 'desc'],
        description: 'Sort order'
    })
    @IsOptional()
    @IsIn(['asc', 'desc'])
    sortOrder?: 'asc' | 'desc';
}
