import { Injectable, Inject } from '@nestjs/common';
import { Knex } from 'knex';
import { GetPatientsSummaryDto } from './dto/get-patients-summary.request';
import { GetPatientFilesDto } from './dto/get-patient-files.request';
import type { PatientsSummary } from './interfaces/patients-summary.interface';
import type { FileList } from './interfaces/file-list.interface';

@Injectable()
export class PatientsClient {

    // Inject the KNEX_CONNECTION in the constructor to enable database access.
    constructor(@Inject('KNEX_CONNECTION') private readonly knex: Knex) { }


    // Check patients
    async checkPatientExists(patientId: string): Promise<boolean> {
        const [{ count }] = await this.knex('zcc_file')
            .where('patient_id', patientId)
            .count<{ count: number }[]>({ count: '*' });
        return Number(count) > 0;
    }


    // Common logic to apply file filters
    private applyFileFilters(qb: Knex.QueryBuilder, filters: {
        search?: string;
        fileTypes?: string[];
        dataTypes?: string[];
        fileSizeMin?: number;
        fileSizeMax?: number;
    }) {
        const { search, fileTypes, dataTypes, fileSizeMin, fileSizeMax } = filters;

        if (fileSizeMin != null) qb.where('z.size', '>=', fileSizeMin);
        if (fileSizeMax != null) qb.where('z.size', '<=', fileSizeMax);
        if (fileTypes?.length) qb.whereIn('z.type', fileTypes);

        if (search) {
            const keyword = `%${search}%`;
            qb.where(q =>
                q.where('z.patient_id', 'like', keyword)
                    .orWhere('z.name', 'like', keyword)
                    .orWhere('z.biosample_id', 'like', keyword)
            );
        }

        if (dataTypes?.length) {
            qb.whereExists(function () {
                this
                    .select('*')
                    .from('zcc_metadata as dm')
                    .whereRaw('dm.file_id = z.id')
                    .andWhere('dm.key', '=', 'data_types')
                    .whereIn('dm.value', dataTypes);
            });
        }
    }

    // Subquery builder for patient-level metadata
    // Used to extract metadata values like study, sequencing, data_types
    private patientMetadataSubquery(key: string) {
        return this.knex.raw(
            `(
                SELECT GROUP_CONCAT(DISTINCT m.value ORDER BY m.value SEPARATOR ',')
                FROM zcc_metadata m
                WHERE m.file_id IN (
                SELECT id FROM zcc_file WHERE patient_id = z.patient_id
                ) AND m.key = ?
            ) AS ??`,
            [key, key] // binds the ? and ?? placeholders
        );
    }


    // Subquery builder for file-level metadata
    private fileMetadataSubquery(key: string) {
        return this.knex.raw(
            `(
            SELECT GROUP_CONCAT(DISTINCT m.value ORDER BY m.value SEPARATOR ',')
            FROM zcc_metadata m
            WHERE m.file_id = z.id
            AND m.key = ?
        ) AS ??`,
            [key, key]
        );
    }


    // Fetch a summary list of patients
    async getPatientSummaries(dto: GetPatientsSummaryDto): Promise<{
        totalPatientsCount: number;
        summaries: PatientsSummary[];
    }> {
        const {
            page = 1,
            pageSize = 20,
            search,
            fileTypes,
            dataTypes,
            fileSizeMin,
            fileSizeMax,
            sortBy = 'created_date',
            sortOrder = 'desc',
        } = dto; // extract parameters from DTO with default values


        const offset = (page - 1) * pageSize;

        // 1) Count distinct patients matching filters
        const [filteredPatients] = await this.knex('zcc_file as z')
            .modify(qb => this.applyFileFilters(qb, { search, fileTypes, dataTypes, fileSizeMin, fileSizeMax }))
            .countDistinct({ total: 'z.patient_id' });

        // Convert string to number
        const totalPatientsCount = Number(filteredPatients.total);
        if (!totalPatientsCount) return { totalPatientsCount, summaries: [] };


        // 2) Aggregate file data per patient: SUM, COUNT, MAX
        const summarizedData = await this.knex('zcc_file as z')
            .select([
                'z.patient_id',
                this.knex.raw('SUM(z.size)       AS total_size'), // total size
                this.knex.raw('COUNT(*)          AS file_count'), // total file count
                this.knex.raw('MAX(z.created_at) AS created_date'), // lastest created file
            ])
            .modify(qb => this.applyFileFilters(qb, { search, fileTypes, dataTypes, fileSizeMin, fileSizeMax }))
            .groupBy('z.patient_id')
            .orderBy(sortBy === 'total_size' ? 'total_size' : 'created_date', sortOrder)
            .limit(pageSize)
            .offset(offset);

        // Get filtered patients ID
        const patientIds = summarizedData.map(r => r.patient_id);

        // 3) Fetch metadata for each patient
        const allMetadata = await this.knex('zcc_file as z')
            .select([
                'z.patient_id',
                //file_types
                this.knex.raw(`(
                SELECT GROUP_CONCAT(DISTINCT f.type ORDER BY f.type SEPARATOR ',')
                FROM zcc_file f WHERE f.patient_id = z.patient_id
                ) AS file_types`),
                //genome
                this.knex.raw(`(
                SELECT GROUP_CONCAT(DISTINCT f.ref_genome ORDER BY f.ref_genome SEPARATOR ',')
                FROM zcc_file f WHERE f.patient_id = z.patient_id
                ) AS genome`),
                this.patientMetadataSubquery('study'),
                this.patientMetadataSubquery('sequencing'),
                this.patientMetadataSubquery('data_types'),
            ])
            .whereIn('z.patient_id', patientIds)
            .groupBy('z.patient_id');

        // Map metadata by patient_id for easy merging
        const metadataMap = new Map<string, any>(
            (allMetadata as any[]).map(m => [m.patient_id, m])
        );

        // 4) Merge aggregated data with metadata
        const summaries: PatientsSummary[] = summarizedData.map(r => {
            const m = metadataMap.get(r.patient_id) || {};
            return {
                patient_id: r.patient_id,
                total_size: Number(r.total_size),
                file_count: Number(r.file_count),
                created_date: r.created_date,
                genome: m.genome || '',
                file_types: m.file_types || '',
                study: m.study || '',
                sequencing: m.sequencing || '',
                data_types: m.data_types || '',
            };
        });

        return { totalPatientsCount, summaries };
    }


    // Fetch paginated file list for a single patient (with filters and sorting)
    async getPatientFiles(dto: GetPatientFilesDto): Promise<{
        totalFileCount: number;
        files: FileList[];
    }> {
        const {
            patientId,
            page = 1,
            pageSize = 20,
            search,
            dataTypes,
            fileTypes,
            fileSizeMin,
            fileSizeMax,
            sortBy = 'created_at',
            sortOrder = 'desc',
        } = dto;

        const offset = (page - 1) * pageSize;


        // Query for selected patient and filters
        const filteredFiles = this.knex('zcc_file as z')
            .where('z.patient_id', patientId)
            .modify(qb => this.applyFileFilters(qb, { search, fileTypes, dataTypes, fileSizeMin, fileSizeMax }));

        // Total file count
        const filesCount = await filteredFiles.clone().count('* as total')
        const totalFileCount = Number(filesCount[0].total)

        // Fetch file list (with metadata subqueries)
        const fileRow = await filteredFiles
            .select([
                'z.id',
                'z.name',
                this.fileMetadataSubquery('study'),
                'z.ref_genome AS genome',
                'z.type AS file_type',
                this.fileMetadataSubquery('data_types'),
                'z.size',
                this.fileMetadataSubquery('sequencing'),
                'z.created_at',
            ])
            .orderBy(sortBy === 'file_size' ? 'z.size' : 'z.created_at', sortOrder)
            .limit(pageSize)
            .offset(offset);

        // Convert comma-separated strings to arrays for frontend convenience
        const files = fileRow.map(item => ({
            ...item,
            study: item.study ? item.study.split(',') : [],
            file_type: item.file_type ? item.file_type.split(',') : [],
            data_types: item.data_types ? item.data_types.split(',') : [],
            sequencing: item.sequencing ? item.sequencing.split(',') : [],
        }));

        return {
            totalFileCount,
            files,
        };
    }
}
