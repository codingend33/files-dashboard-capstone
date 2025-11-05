/**
 * This defines the Download SDK for the frontend application, used to fetch download URLs.
 */
import { AxiosInstance } from 'axios';
import { BASE_URL } from '../Constants/Common/Dimensions.constants';

export interface DownloadParam {
  allChecked: boolean;
  filterParam: Record<string, any>;
  selectedPatients: string[];
  selectedFiles: Record<string, string[]>;
  ignoredFiles: Record<string, string[]>;
}

export interface DownloadLinkItem {
  fileId: string;
  fileName: string;
  url: string;
}

export interface DownloadLinkResponse {
  downloadLinks: DownloadLinkItem[];
  missingFileNames?: string[];
}

export interface IDownloadSDK {
  fetchDownloadLinks: (params: DownloadParam) => Promise<DownloadLinkResponse>;
}

export function createDownloadSDK(instance: AxiosInstance): IDownloadSDK {
  return {
    async fetchDownloadLinks(params: DownloadParam): Promise<DownloadLinkResponse> {
      const response = await instance.post(`${BASE_URL}/download/urls`, params);
      const data = response.data.data;
      return {
        downloadLinks: data.downloadLinks || [],
        missingFileNames: data.missingFileNames || [],
      };
    },
  };
}
