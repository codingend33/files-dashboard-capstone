import { Controller, Get, Query, Param } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiQuery } from '@nestjs/swagger';
import { GetPatientsSummaryDto } from './dto/get-patients-summary.request';
import { GetPatientFilesDto } from './dto/get-patient-files.request';
import { GetPatientsSummaryResponse } from './dto/get-patients-summary.response';
import { GetPatientFilesResponse } from './dto/get-patient-files.response';

@ApiTags('patients')
@Controller('patients')
export class PatientsController {

    constructor(
        private readonly patientsService: PatientsService,
    ) { }


    // Get patient summary
    @Get('/files/summary')
    @ApiOperation({ summary: 'Get patients lists' })
    @ApiResponse({ status: 200, description: 'Successfully retrieved patient summaries' })
    @ApiResponse({ status: 400, description: 'Invalid query parameters' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    async getPatientSummaries(
        // The @Query() decorator extracts data from the URL query parameters and automatically binds it to a GetPatientsSummaryDto object.
        @Query() query: GetPatientsSummaryDto
    ): Promise<GetPatientsSummaryResponse> {  // The return type is defined in the corresponding response DTO.
        // Pass the query parameters to the service layer method.
        // Then return the result directly to the frontend.
        return this.patientsService.getPatientSummaries(query);
    }

    // Get file list for a single patient group, with path parameter
    @Get('/:patientId/files')
    @ApiOperation({ summary: 'Get files for one patient' })
    @ApiResponse({ status: 200, description: 'Successfully retrieved files for the patient' })
    @ApiResponse({ status: 404, description: 'Patient not found' })
    @ApiResponse({ status: 400, description: 'Invalid patient ID or parameters' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    async getPatientFiles(
        @Param('patientId') patientId: string, // Use the @Param decorator to extract the value of patientId from the URL.
        @Query() query: GetPatientFilesDto,
    ): Promise<GetPatientFilesResponse> {// The return type is defined in the corresponding response DTO.
        // Inject patientId into the DTO
        query.patientId = patientId;
        // Merge patientId and query parameters into one object.
        return this.patientsService.getPatientFiles({ patientId, ...query });
    }

}
