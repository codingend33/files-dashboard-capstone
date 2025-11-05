/**
 * This component is for managing the logic of getting download URLs from the backend.
 */
import { forwardRef, useImperativeHandle, useState } from 'react';
import DownloadList from './DownloadList';
import { useBaseSDK } from '../../Contexts/BaseSDKContext';

export interface ToURLProps {
  UrLParam: {
    allChecked: boolean;  // selected all patients' all files
    filterParam: Record<string, any>;  // filter logic judgment at backend
    selectedPatients: Set<string>;     // choosed patient ID
    selectedFiles: Map<string, string[]>;  // patient ID to file id 
    ignoredFiles: Map<string, string[]>;   // files that were manually excluded
  };
}

export const ToURL = forwardRef(({ UrLParam }: ToURLProps, ref) => {
  const [fileIds, setFileIds] = useState<string[]>([]);
  const [urlMap, setUrlMap] = useState<Record<string, string>>({});
  const [missingNames, setMissingNames] = useState<Set<string>>(new Set());
  const [nameMap, setNameMap] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { download } = useBaseSDK();

  useImperativeHandle(ref, () => ({
    handleGetUrl
  }));

  const handleGetUrl = async () => {
    try {
      setLoading(true);
      setError('');
      
      const paramsForBackend = {
        allChecked: UrLParam.allChecked,
        filterParam: UrLParam.filterParam,
        selectedPatients: [...UrLParam.selectedPatients],
        
        selectedFiles: Object.fromEntries(UrLParam.selectedFiles),
        ignoredFiles: Object.fromEntries(UrLParam.ignoredFiles)
      };

      const { downloadLinks, missingFileNames = [] } = await download.fetchDownloadLinks(paramsForBackend);
      
      const tempUrlMap: Record<string, string> = {};
      const tempNameMap: Record<string, string> = {};
      
      downloadLinks.forEach(item => {
        tempUrlMap[item.fileId] = item.url;
        tempNameMap[item.fileId] = item.fileName; 
      });
      
      const missingEntries: string[] = [];

      for (let i = 0; i < missingFileNames.length; i++) {
        const fakeId = `missing_${Date.now()}_${i}`;
        tempNameMap[fakeId] = missingFileNames[i];
        missingEntries.push(fakeId);
      }

      setFileIds([...downloadLinks.map(f => f.fileId), ...missingEntries]);
      setUrlMap(tempUrlMap);
      setMissingNames(new Set(missingEntries));
      setNameMap(tempNameMap);
      setOpen(true);
    } catch (err: any) {
      // Error handling
      const serverMsg = err?.response?.data?.message;
      let errorMsg = 'Fail to get URL. Please try again';
      
      if (serverMsg) {
        errorMsg = serverMsg.includes('cannot find') ? serverMsg : `server worring: ${serverMsg}`;
      } else {
        console.warn('Download abnormal:', err);
      }
      
      setError(errorMsg);
      
      if (errorMsg.toLowerCase().includes('no patient') || 
          errorMsg.toLowerCase().includes('no file')) {
        setOpen(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <DownloadList
      open={open}
      onClose={() => setOpen(false)}
      fileIds={fileIds}
      urlMap={urlMap}
      missingIds={missingNames}
      nameMap={nameMap}
      loading={loading}
      error={error}
    />
  );
});
