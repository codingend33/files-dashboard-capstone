/**
 * This file defines the BaseSDK context provider for the frontend.
 * 
 * Include:
 * Initialize axios instances with unified baseURL and headers
 * Encapsulate API logic: patients, filters, download links
 */
import { useAccount, useMsal } from '@azure/msal-react';
import axios from 'axios';
import {
  ReactNode, createContext, useCallback, useContext, useEffect, useState,
} from 'react';
import LoadingPage from '../Components/Pages/Loading/LoadingPage';
import { IAuthSDK, createAuthSDK } from '../Utils/SDK/AuthSDK';
import { IPatientSDK, createPatientSDK } from './PatientSDK';
import { IFilterSDK, createFilterSDK } from './FilterTypesSDK';
import { IDownloadSDK, createDownloadSDK } from './DownloadSDK';
export interface IBaseSDK {
  auth: IAuthSDK;
  patients: IPatientSDK;
  filters: IFilterSDK;
  download: IDownloadSDK;
}

interface IProps {
  children: ReactNode;
}

// eslint-disable-next-line @typescript-eslint/naming-convention
export const BaseSDKContext = createContext<IBaseSDK>({} as IBaseSDK);
export const useBaseSDK = (): IBaseSDK => useContext(BaseSDKContext);

export function BaseSDKProvider({ children }: IProps): JSX.Element {
  const {
    accounts,
    inProgress,
    instance: msalInstance,
  } = useMsal();
  const account = useAccount(accounts[0] || {});

  const [baseSDK, setBaseSDK] = useState<IBaseSDK>();

  const createInterceptors = useCallback(async (req) => {
    // Magic to ensure calls to wait for auth first
    // while (inProgress !== 'none') { /* wait for auth */ }
    // if (msalInstance && account) {
    //   try {
    //     const tokenResult = await msalInstance.acquireTokenSilent({
    //       scopes: [`${import.meta.env.VITE_AUTH_CLIENT_ID}/User.Read`],
    //       account,
    //     });
    //     const newReq = req;
    //     newReq.headers.Authorization = `Bearer ${tokenResult.accessToken}`;
    //     newReq.headers['Content-Type'] = 'application/json';

    //     return newReq;
    //   } catch (err) {
    //     msalInstance.logoutRedirect({
    //       // Return false if you would like to stop navigation after local logout
    //       onRedirectNavigate: () => false,
    //     });
    //     console.error(err);
    //   }
    // }
    return {
      ...req,
      headers: {
        ...req.headers,
        'Content-Type': 'application/json',
      },
    };
  }, [account, inProgress, msalInstance]);

  useEffect(() => {
    function initBaseSDK(): IBaseSDK {
      const instance = axios.create({
        baseURL: import.meta.env.VITE_API_URL,
      });
      const authInstance = axios.create({
        baseURL: import.meta.env.VITE_AUTH_URL,
      });

      instance.interceptors.request.use(createInterceptors);
      authInstance.interceptors.request.use(createInterceptors);

      return {
        auth: createAuthSDK(authInstance),
        patients: createPatientSDK(instance),
        filters: createFilterSDK(instance),
        download: createDownloadSDK(instance),
      };
    }
    if (inProgress === 'none') setBaseSDK(initBaseSDK());
  }, [createInterceptors, inProgress]);

  return baseSDK ? (
    <BaseSDKContext.Provider value={baseSDK}>
      {children}
    </BaseSDKContext.Provider>
  ) : (
    <LoadingPage />
  );
}
