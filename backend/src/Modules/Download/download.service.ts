import { Injectable } from '@nestjs/common';
import { DownloadDbClient } from './download-db.client';
import { DownloadS3Client } from './download-s3.client';
import { GetDownloadLinkRequestDto } from './dto/get-download-link.request';
import { GetDownloadLinkResponse, DownloadLinkItem } from './dto/get-download-link.response';

@Injectable()
export class DownloadService {
    constructor(
        private readonly dbClient: DownloadDbClient, // Injects the database client
        private readonly s3Client: DownloadS3Client, // Injects the S3 client for URL generation
    ) { }

    async getDownloadUrls(params: GetDownloadLinkRequestDto): Promise<GetDownloadLinkResponse> {
        const {
            allChecked,
            filterParam = {},
            selectedPatients = [],
            selectedFiles = {},
            ignoredFiles = {},
        } = params;


        // Reject if no selection or filter criteria is specified
        if (
            !allChecked &&
            selectedPatients.length === 0 &&
            Object.keys(selectedFiles).length === 0 &&
            Object.keys(ignoredFiles).length === 0
        ) {
            throw new Error('Invalid parameters: allChecked is false, but no patient or file selected.');
        }

        const candidateFileMap: Record<string, string[]> = {}; // patientId -> fileIds


        // Step 1: Determine patient IDs to include
        let patientIds: string[] = [];

        if (allChecked) {
            patientIds = await this.dbClient.getAllPatientIds(filterParam);
        } else {
            const ignoredPatients = Object.keys(ignoredFiles ?? {});
            patientIds = Array.from(new Set([...(selectedPatients ?? []), ...ignoredPatients]));
        }

        // Step 2: Retrieve fileIds for each patientId
        if (patientIds.length > 0) {

            const { patientfiles } = await this.dbClient.getFilesForPatients(patientIds, filterParam);

            for (const [pid, { files }] of Object.entries(patientfiles as Record<string, { files: any[] }>)) {
                if (!candidateFileMap[pid]) candidateFileMap[pid] = [];
                candidateFileMap[pid].push(...files.map(f => f.id));
            }

        }

        // Step 3: Append explicitly selected fileIds
        if (Object.keys(selectedFiles).length > 0) {

            const flatFileIds = Object.values(selectedFiles).flat();

            if (flatFileIds.length > 0) {
                const sortedRows = await this.dbClient.getSortedFilesByIds(flatFileIds, filterParam);

                for (const row of sortedRows) {
                    const pid = row.patient_id;
                    if (!candidateFileMap[pid]) candidateFileMap[pid] = [];
                    candidateFileMap[pid].push(row.id);
                }
            }
        }


        // Step 4: Exclude ignored files
        const finalFileIds = new Set<string>();
        for (const [pid, fileIds] of Object.entries(candidateFileMap)) {
            const ignoredSet = new Set(ignoredFiles?.[pid] || []);
            for (const fid of fileIds) {
                if (!ignoredSet.has(fid)) {
                    finalFileIds.add(fid);
                }
            }
        }

        const finalFileIdList = Array.from(finalFileIds);

        // Step 5: Generate presigned download URLs
        const validTime = 3600;
        const rawDownloadLinks = await this.s3Client.getPresignedUrls(
            finalFileIdList,
            validTime
        );

        // Step 6: Map fileIds to fileNames
        const fileNameRows = await this.dbClient.getFileNamesByIds(finalFileIdList);
        const fileNameMap = new Map(fileNameRows.map(row => [row.id, row.file_name]));

        // Step 7: Compose final downloadLinks array
        const downloadLinks: DownloadLinkItem[] = rawDownloadLinks.map(link => ({
            fileId: link.fileId,
            fileName: fileNameMap.get(link.fileId) ?? 'Unknown',
            url: link.url,
        }));

        // Step 8: Identify any fileIds that failed to generate URLs
        const generatedFileIdSet = new Set(rawDownloadLinks.map(link => link.fileId));
        const missingFileIds = finalFileIdList.filter(id => !generatedFileIdSet.has(id));

        let missingFileNames: string[] = [];

        if (missingFileIds.length > 0) {
            const rows = await this.dbClient.getFileNamesByIds(missingFileIds);
            missingFileNames = rows.map(row => row.file_name ?? 'Unknown');
        }


        return {
            downloadLinks,
            totalCount: downloadLinks.length,
            missingFileNames,  // fileIds missing from zcc_netapp or URL generation failed
        };
    }
}