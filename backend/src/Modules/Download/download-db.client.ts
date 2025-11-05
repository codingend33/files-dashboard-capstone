import { Inject, Injectable } from '@nestjs/common';
import { Knex } from 'knex';

@Injectable()
export class DownloadDbClient {
    constructor(@Inject('KNEX_CONNECTION') private readonly knex: Knex) { }

    // Retrieves distinct patient IDs based on optional keyword search.
    async getAllPatientIds(filter: any): Promise<string[]> {
        const rows = await this.knex('zcc_file')
            .modify((qb) => {
                if (filter.search) {
                    const search = `%${filter.search}%`;
                    qb.where((builder) => {
                        builder
                            .where('patient_id', 'like', search)
                            .orWhere('name', 'like', search)
                            .orWhere('biosample_id', 'like', search);
                    });
                }
            })
            .distinct('patient_id');

        return rows.map(r => r.patient_id);
    }

    //Retrieves a sorted list of file IDs and patient IDs based on the provided fileId list.
    async getSortedFilesByIds(fileIds: string[], filter: any): Promise<any[]> {

        const sortFieldMap: Record<string, string> = {
            file_size: 'z.size',
            created_at: 'z.created_at',
        };

        const sortBy = sortFieldMap[filter.sortBy] || 'z.size';
        const sortOrder = filter.sortOrder || 'asc';

        return this.knex('zcc_file as z')
            .whereIn('z.id', fileIds)
            .orderBy(sortBy, sortOrder)
            .select('z.id', 'z.patient_id');
    }

    // Given a list of file IDs, returns a mapping of id -> file_name.
    async getFileNamesByIds(fileIds: string[]): Promise<{ id: string; file_name: string }[]> {
        return this.knex('zcc_file')
            .select('id', 'name as file_name')
            .whereIn('id', fileIds);
    }

    // For each patient, fetch all file records that match the given filter conditions.
    async getFilesForPatients(patientIds: string[], filter: any): Promise<any> {
        const patientfiles: Record<string, { fileCount: number; files: any[] }> = {};

        for (const pid of patientIds) {
            const query = this.knex('zcc_file as z')
                .where('z.patient_id', pid)
                .modify(qb => {
                    if (filter.dataTypes?.length) {
                        qb.whereExists(function () {
                            this.select('*')
                                .from('zcc_metadata as dm')
                                .whereRaw('dm.file_id = z.id')
                                .andWhere('dm.key', '=', 'data_types')
                                .whereIn('dm.value', filter.dataTypes);
                        });
                    }
                    if (filter.fileTypes?.length) {
                        qb.whereIn('z.type', filter.fileTypes);
                    }
                    if (filter.fileSizeMin != null) {
                        qb.andWhere('z.size', '>=', filter.fileSizeMin);
                    }
                    if (filter.fileSizeMax != null) {
                        qb.andWhere('z.size', '<=', filter.fileSizeMax);
                    }

                    const sortFieldMap: Record<string, string> = {
                        file_size: 'z.size',
                        created_at: 'z.created_at',
                    };

                    const sortBy = filter.sortBy ?? 'file_size';
                    const sortOrder = filter.sortOrder ?? 'asc';

                    const sortColumn = sortFieldMap[sortBy];
                    if (sortColumn) {
                        qb.orderBy(sortColumn, sortOrder);
                    }
                });

            const rows = await query.select('id');

            patientfiles[pid] = {
                fileCount: rows.length,
                files: rows,
            };
        }

        return {
            totalPatientsCount: patientIds.length,
            patientfiles,
        };
    }
}