import { PatientsSummary } from '../interfaces/patients-summary.interface';

export interface GetPatientsSummaryResponse {
    totalPatientsCount: number;
    summaries: PatientsSummary[];
    message?: string;
}
