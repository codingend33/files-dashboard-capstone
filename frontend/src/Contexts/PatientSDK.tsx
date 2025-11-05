/**
 * PatientSDK.ts
 * ----------------------------------------------------------------------------
 * This module defines methods for patient information and file data from the backend API.
 */
import { AxiosInstance } from "axios";
import { BASE_URL } from "../Constants/Common/Dimensions.constants";
import { PATIENT_PAGESIZE } from "../Constants/Common/Dimensions.constants";

export interface IPatientSDK {
  getPatients: (params: any) => Promise<any>;
  getPatientFiles: (params: any) => Promise<any>;
}

export function createPatientSDK(instance: AxiosInstance): IPatientSDK {
  return {
    getPatients: async (params) => {
      const response = await instance.get(`${BASE_URL}/patients/files/summary`, { params });
      const data = response.data.data;
      return {
        items: data.summaries,
        hasMore: data.summaries.length + (params.page - 1) * PATIENT_PAGESIZE < data.totalPatientsCount,
        counts: data.totalPatientsCount,
      };
    },

    getPatientFiles: async (params) => {
      const response = await instance.get(`${BASE_URL}/patients/${params.patientId}/files`, { params });
      return {
        items: response.data.data.files,
      };
    },
  };
}
