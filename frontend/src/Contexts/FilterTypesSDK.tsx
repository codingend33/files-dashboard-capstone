/**
 * This module defines the Filter SDK for fetching filter options.
 */

import { AxiosInstance } from 'axios';
import { BASE_URL } from '../Constants/Common/Dimensions.constants';

export interface IFilterSDK {
  getFilterOptions: () => Promise<{ filterItems: { [key: number]: string[] } }>;
}

export function createFilterSDK(instance: AxiosInstance): IFilterSDK {
  return {
    async getFilterOptions() {
      const response = await instance.get(`${BASE_URL}/files/filters/options`);
      const data = response.data.data;

      const filterItems: { [key: number]: string[] } = {
        0: ['All', ...data.data_types],
        1: ['All', ...data.file_types],
      };

      return { filterItems };
    },
  };
}
