export interface PatientsSummary {
    patient_id: string | null;
    file_count: number;
    total_size: number;
    created_date: string;
    file_types: string;
    genome: string;
    study: string;
    sequencing: string;
    data_types: string;
}