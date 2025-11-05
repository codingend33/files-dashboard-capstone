// src/Modules/Create/create.controller.ts
import {Controller,Post,Body,UploadedFiles,UseInterceptors,BadRequestException,} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { Express } from 'express';
import {ApiTags,ApiOperation,ApiBody,ApiResponse,ApiConsumes,} from '@nestjs/swagger';
import { FilesService } from './create.service';
import { CreateMetadataDto } from './DTO/create-file.dto';
import { ref } from 'joi';

@ApiTags('files')
@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  /* ---------- 1. Save metadata only ---------- */
  @Post('metadata')
  @ApiOperation({ summary: 'Only saves the file metadata (without uploading the actual file)' })
  @ApiBody({type: CreateMetadataDto,
    examples: {
      fullExample: {
        summary: 'metadata example',
        value: {
          name: 'main.json',
          size: 2048,
          type: 'json',
          md5: 'abc123',
          refGenome: 'hg38',
          patientId: 'P001',
          biosampleId: 'B001',
          metadata: {
            platform: 'Illumina',
            lane: 'L001',
            source: 'blood'
          },
          secondaryFileIds: ['uuid-1', 'uuid-2']
        }
      }
    }
})
  @ApiResponse({ status: 201, description: 'Metadata has been saved' })
  async createMetadata(@Body() dto: CreateMetadataDto) {
    const id = await this.filesService.createMetadataOnly(dto);
    return { success: true, fileId: id };
  }

  /* ---------- 2. Upload file and save metadata ---------- */
  @Post('upload')
  @ApiOperation({ summary: 'Upload the file and save its metadata (≤50 MB)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'metadata'],
      properties: {
        file: { type: 'string', format: 'binary' ,description: 'main file',},
        signatureFile: { type: 'string', format: 'binary', description: 'Signature file (optional)' },
        metadata: {
          type: 'string',
          description: 'CreateMetadataDto JSON string',
          example: JSON.stringify({
            md5: 'abc123',
            refGenome: 'hg38',
            patientId: 'P001',
            biosampleId: 'B001',
            metadata: {
              platform: 'Illumina',
            },
            signature: {
              md5: 'sig-md5',
              userId: 'user-001'
            },
            secondaryFileIds: ['uuid-1'],
          }, null, 2), 
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'File and metadata have been saved' })


  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'file', maxCount: 1 },
        { name: 'signatureFile', maxCount: 1 }
      ],
      {
        limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
      }
    )
  )
  async uploadFile(
    @UploadedFiles()
    files: {
      file?: Express.Multer.File[];
      signatureFile?: Express.Multer.File[];
    },
    @Body('metadata') metadataStr: string,
  ) {
    const file = files.file?.[0];
    const signatureFile = files.signatureFile?.[0];

    if (!file) throw new BadRequestException('The file cannot be empty');
    if (!metadataStr) throw new BadRequestException('Metadata cannot be empty');

    // 1. Parse metadata JSON
    let parsed: Partial<CreateMetadataDto>;
    try {
      parsed = JSON.parse(metadataStr);
    } catch {
      throw new BadRequestException('Metadata is not a valid JSON');
    }

    // 2. Extract mimetype and set default values
    const mimeParts = file.mimetype.split('/');
    const simplifiedType = mimeParts[1]; // e.g., 'png' from 'image/png'
    const dto: CreateMetadataDto = {
      ...parsed,
      name: parsed.name ?? file.originalname,
      size: parsed.size ?? file.size,          // file.size 单位：字节
      type: parsed.type ?? simplifiedType,
    } as CreateMetadataDto;

    // 3. If signature file is provided, add it to the DTO
    if (dto.signature && signatureFile) {
      dto.signature.file = signatureFile;
    }

    
    const userId = dto.signature?.userId ?? 'anonymous';
    const fileId = await this.filesService.createWithObject(userId, file, dto, signatureFile);
    return { success: true, fileId };
  }
}
