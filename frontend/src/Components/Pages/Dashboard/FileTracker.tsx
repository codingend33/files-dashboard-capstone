/**
 * File Tracker Page
 * 
 * - Manages patient and file data fetching from APIs.
 * - Maintains state for filtering, sorting, and searching, as controlled by child components.
 * - Handles pagination and lazy loading of patient data.
 */
import { Box, styled } from '@mui/material';
import { useState, useEffect, useMemo, useRef } from 'react';
import NavBar from '../../NavBar/NavBar';
import SearchBar from '../../SearchBar/SearchBar';
import PatientFileList from '../../Display/PaitentList';
import { PATIENT_PAGESIZE, FILES_PAGESIZE } from '../../../Constants/Common/Dimensions.constants';
import { useDebounceEffect } from '../../../Hooks/useDebounceEffect';
import { useBaseSDK } from '../../../Contexts/BaseSDKContext';

interface PatientFile {
  id: string;
  study: any[];
  genome: string;
  file_type: string[];
  data_types: any[];
  size: number;
  sequencing: any[];
  created_at: string;
}

type PatientFiles = { [patientId: string]: PatientFile[]; };

interface Patient {
  patient_id: string;
  study: string;
  genome: string;
  file_types: string;
  data_types: string;
  total_size: string;
  sequencing: string;
  file_count: number;
  created_date: string;
}

interface ToURLHandle {
  handleGetUrl: () => void;
}

const PageWrapper = styled(Box)(({ theme }) => ({
  minHeight: '100vh',
  width: '100vw',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  backgroundColor: theme.colours.core.grey10, 
}));

export default function FileTrackerPage(): JSX.Element {
  const [sortOption, setSortOption] = useState<string>("");
  const [fileSize, setfileSize] = useState<[number, number]>([0, 0]);
  const [dataType, setDataType] = useState<string[]>([]);
  const [fileType, setFileType] = useState<string[]>([]);
  const [searchId, setSearchId] = useState("");
  const [patientList, setPatientList] = useState<Patient[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingFile, setLoadingFile] = useState("");
  const [hasMore, setHasMore] = useState(true);
  const [patientFiles, setPatientFiles] = useState<PatientFiles>({});
  const [minSize, maxSize] = fileSize;
  const [patientCount, setPatientCount] = useState<[number, number]>([0, 0]);
  const toURLRef = useRef<ToURLHandle>(null);
  const [selectedPatients, setSelectedPatients] = useState<Set<string>>(new Set());
  const [selectedFiles, setSelectedFiles] = useState<Map<string, string[]>>(new Map());
  //const [hasSelectedFiles, setHasSelectedFiles] = useState(false); 
  const [ignoredFiles, setIgnoredFiles] = useState<Map<string, string[]>>(new Map());
  const { patients } = useBaseSDK();

  // Fetch patient list on page change (infinite scroll)
  useEffect(() => {
    setLoading(true);
    patients.getPatients(patientFileParams({patientPage: page, paramType: "patient"})).then(({ items: newPatients, hasMore: more, counts }) => {
      setPatientList((prevList) => {
        const existingIds = new Set(prevList.map((p) => p.patient_id));
        const filtered = newPatients.filter((p) => !existingIds.has(p.patient_id));
        return [...prevList, ...filtered];
      });
      let loadCount = 0;
      loadCount = (page - 1) * PATIENT_PAGESIZE + newPatients.length;
      setPatientCount([loadCount, counts])
      setHasMore(more);
      setLoading(false);
    });
  }, [page]);

  // Fetch patient list on filter/search change
  useDebounceEffect(() => {
    setPage(1);
    setLoading(true);
    setHasMore(true);
    setPatientFiles({});
  
    patients.getPatients(patientFileParams({ patientPage: 1, paramType: "patient" })).then(({ items: newPatients, hasMore: more, counts }) => {
      setPatientList(newPatients);
  
      const loadCount =
        page > 1
          ? (page - 1) * PATIENT_PAGESIZE + newPatients.length
          : newPatients.length;
  
      setPatientCount([loadCount, counts]);
      setHasMore(more);
      setLoading(false);
    });
  }, [sortOption, fileSize, dataType, fileType, searchId], 500); 

  // handle infinite scroll
  const handleLoadMore = () => {
    if (!loading && hasMore) {
      setPage((prev) => prev + 1);
    }
  };

  const patientFileParams = ({filePage = 0, patientId = "", patientPage = 0, paramType = "file"} = {}) => {
    const params: any = {};
    if (patientId) params.patientId = patientId;
    if (paramType === "patient" || paramType === "file") {
      params.page = paramType === "patient" ? patientPage : filePage;
      params.pageSize = paramType === "patient" ? PATIENT_PAGESIZE : FILES_PAGESIZE;
    }
    
    if (! (minSize === 0 && maxSize === 0)) {
        params.fileSizeMin = minSize;
        params.fileSizeMax = maxSize;
    }
    if (fileType.length > 0) { params.fileTypes = fileType; }
    if (dataType.length > 0) { params.dataTypes = dataType; }
    if (searchId.trim()) { params.search = searchId.trim(); }
    if (sortOption === "dateDesc" || sortOption === "sizeDesc") {
      params.sortOrder = "desc";
    } else if (sortOption === "dateAsc" || sortOption === "sizeAsc") {
      params.sortOrder = "asc";
    }
    if (sortOption === "dateDesc" || sortOption === "dateAsc") {
      params.sortBy = "created_date";
    } else if (sortOption === "sizeDesc" || sortOption === "sizeAsc") {
      params.sortBy = (paramType === "patient" || paramType === "URL") ? "total_size" : "file_size";
    }
    return params;
  };

  // Fetch file list
  const handlePatientFile = (filePage, patientId) => {
    if (filePage === 0) {
      setPatientFiles((prev) => {
        const { [patientId]: _, ...rest } = prev;
        return rest;
      });
    } else {
      setLoadingFile(patientId);
      const params = patientFileParams({filePage, patientId});
      patients.getPatientFiles(params).then(({ items: newFiles }) => {
        setPatientFiles(prev => ({
          ...prev,
          [patientId]: [...newFiles]
        }));
        setLoadingFile("");
      });
    }
  }

  const filterParam = useMemo(() => {
    return patientFileParams({ paramType: "URL" });
  }, [sortOption, fileSize, dataType, fileType, searchId]);

  const hasSelectedFiles = useMemo(() => {
    for (const files of selectedFiles.values()) {
      if (files.length > 0) return true;
    }
  
    for (const [pid, ignoredList] of ignoredFiles) {
      if (selectedPatients.has(pid)) continue; 
  
      const patient = patientList.find(p => p.patient_id === pid);
      if (!patient) continue;
      
      const fileCount = patient.file_count;
      if (fileCount - ignoredList.length > 0) return true;
    }

    for (const pid of selectedPatients) {
      const patient = patientList.find(p => p.patient_id === pid);
      if (!patient) continue;
      
      const ignored = ignoredFiles.get(pid)?.length || 0;
      const fileCount = patient.file_count;
      if (fileCount - ignored > 0) return true;
    }
  
    return false;
  }, [selectedFiles, selectedPatients, ignoredFiles, patientList]);

  return (
    <PageWrapper>
      <NavBar />
      <Box sx={{ width: '90vw', overflowX:'auto' }}>
        <SearchBar 
          setSortOption={setSortOption}
          setfileSize={setfileSize}
          setDataType={setDataType}
          setFileType={setFileType}
          setSearchId={setSearchId}
          patientCount={patientCount}
          onGetURLClick={() => {
            if (hasSelectedFiles) {
              toURLRef.current?.handleGetUrl();
            }
          }}
          hasSelectedFiles={hasSelectedFiles}
        />
        <PatientFileList
          loading={loading}
          hasMore={hasMore}
          loadmore={handleLoadMore}
          patientList={patientList}
          patientFiles={patientFiles}
          handlePatientFile={handlePatientFile}
          filterParam={filterParam}
          loadingFile={loadingFile}
          toURLRef={toURLRef}
          onSelectionChange={(selectedPatients, selectedFiles, ignoredFiles) => {
            setSelectedPatients(selectedPatients);
            setSelectedFiles(selectedFiles);
            setIgnoredFiles(ignoredFiles);
          }}
          
        />
      </Box>
    </PageWrapper>
  );
}
