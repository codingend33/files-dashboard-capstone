// src/Update//update.controller.ts
import {Controller,Put,Patch,Param,Body,UploadedFile,UseInterceptors,BadRequestException,NotFoundException,} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { Express } from 'express';
import {ApiTags,ApiOperation,ApiBody,ApiConsumes,ApiParam,ApiResponse,} from '@nestjs/swagger';
import { FilesUpdateService } from './update.service';
import { CreateMetadataDto, ExtendedMetadataDto, PatchMetadataDto } from './DTO/update.dto';
import { UploadedFiles } from '@nestjs/common';


@ApiTags('files')
@Controller('files')
export class FilesUpdateController {
  constructor(private readonly filesService: FilesUpdateService) {}

 /* ------------------------------------------------------------------
 * 1. PATCH /files/:id/metadata —— Update metadata only
 * ----------------------------------------------------------------*/

  @Patch(':id/')
  @ApiParam({ name: 'id', description: 'The fileId of the file to be updated' })
  @ApiOperation({ summary: 'Update the metadata of an existing file (without replacing the file)' })
  @ApiBody({ type: PatchMetadataDto })
  @ApiResponse({ status: 200, description: 'Metadata updated successfully' })
  async updateMetadata(
    @Param('id') id: string,
    @Body() dto: PatchMetadataDto,
  ) {
    const updated = await this.filesService.updateMetadataOnly(id, dto);
    if (!updated) throw new NotFoundException('The file does not exist or has been deleted');
    return { success: true, fileId: id };
  }
  /* ------------------------------------------------------------------
 * 2. PUT /files/:id/upload —— Replace file and update metadata
 * ----------------------------------------------------------------*/
  @Put(':id/upload')
  @ApiParam({ name: 'id', description: 'The fileId of the file to be replaced' })
  @ApiOperation({summary: 'Replace the content of an existing file and update its metadata (≤50 MB)',})
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
        signatureFile: { type: 'string', format: 'binary' },
        metadata: {
          type: 'string',
          description: 'CreateMetadataDto JSON string',
          example: JSON.stringify(
            {
              md5: 'def456',
              refGenome: 'hg38',
              patientId: 'P002',
              biosampleId: 'B002',
              metadata: { version: 'v2' },
              signature: {
                md5: 'abc999',
                userId: 'u001'
              },
              secondaryFileIds: ['uuid-1'],
            },
            null,
            2,
          ),
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'File replaced successfully' })
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'file', maxCount: 1 },
        { name: 'signatureFile', maxCount: 1 },
      ],
      { limits: { fileSize: 50 * 1024 * 1024 } },
    ),
  )
  async replaceFile(
    @Param('id') id: string,
    @UploadedFiles()
    files: {
      file?: Express.Multer.File[];
      signatureFile?: Express.Multer.File[];
    },
    @Body('metadata') metadataStr?: string,
  ) {
    const file = files.file?.[0];
    const signatureFile = files.signatureFile?.[0];
    if (!file) throw new BadRequestException('file cannot be empty');

    const mimeParts = file.mimetype.split('/');
    const simplifiedType = mimeParts[1]; 

    let dto: ExtendedMetadataDto | undefined;
    if (metadataStr) {
      try {
        dto = JSON.parse(metadataStr);
        dto.type = dto.type ?? simplifiedType;
      } catch {
        throw new BadRequestException('metadata must be a valid JSON string');
      }
    }

    const updated = await this.filesService.replaceFileVersion(id, file, dto, signatureFile);
    if (!updated) throw new NotFoundException('The file does not exist or has been deleted');
    return { success: true, fileId: id };
  }
}
