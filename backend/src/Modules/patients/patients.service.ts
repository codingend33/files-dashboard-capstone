import { Injectable, NotFoundException } from '@nestjs/common';
import { PatientsClient } from './patients.client';
import { GetPatientsSummaryDto } from './dto/get-patients-summary.request';
import { GetPatientFilesDto } from './dto/get-patient-files.request';
import { GetPatientsSummaryResponse } from './dto/get-patients-summary.response';
import { GetPatientFilesResponse } from './dto/get-patient-files.response';

@Injectable()
export class PatientsService {

    constructor(private readonly patientsClient: PatientsClient) { }

    //patient Summary
    async getPatientSummaries(dto: GetPatientsSummaryDto): Promise<GetPatientsSummaryResponse> {
        const { totalPatientsCount, summaries } = await this.patientsClient.getPatientSummaries(dto);
        if (totalPatientsCount === 0) {
            return {
                totalPatientsCount: 0,
                summaries: [],
                message: 'No patient summaries found for current filters.',
            };
        }
        return { totalPatientsCount, summaries };
    }

    //single patient file list
    async getPatientFiles(dto: GetPatientFilesDto): Promise<GetPatientFilesResponse> {

        const exists = await this.patientsClient.checkPatientExists(dto.patientId);
        if (!exists) {
            throw new NotFoundException(`Patient ${dto.patientId} not found`);
        }


        const { totalFileCount, files } = await this.patientsClient.getPatientFiles(dto);

        if (totalFileCount === 0) {
            return {
                totalFileCount: 0,
                files: [],
                message: `No files found for patient ${dto.patientId}`,
            };
        }

        return { totalFileCount, files };
    }


}
