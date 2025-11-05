import { Body, Controller, Post } from '@nestjs/common';
import { DownloadService } from './download.service';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';
import { GetDownloadLinkRequestDto } from './dto/get-download-link.request';
import { GetDownloadLinkResponse } from './dto/get-download-link.response';

@ApiTags('download')
@Controller('download')
export class DownloadController {

    constructor(private readonly downloadService: DownloadService) { }

    @Post('urls')
    @ApiOperation({ summary: 'Get download URLs for selected files' })
    @ApiBody({ type: GetDownloadLinkRequestDto })
    async getDownloadUrls(
        @Body() body: GetDownloadLinkRequestDto,
    ): Promise<GetDownloadLinkResponse> {
        return this.downloadService.getDownloadUrls(body);
    }
}