import { FileList } from '../interfaces/file-list.interface';

export interface GetPatientFilesResponse {
    totalFileCount: number;
    files: FileList[];
    message?: string;
}
