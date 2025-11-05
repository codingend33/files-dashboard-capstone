export interface FileList {
    id: number;
    patient_id: string;
    name: string;
    biosample_id: string;
    size: number;
    created_at: string;
    ref_genome: string;
    study: string[];
    file_type: string[];
    data_types: string[];
    sequencing: string[];
}