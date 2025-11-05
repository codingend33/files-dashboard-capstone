/**
 * Component for displaying patient data and associated files in a table view.
 * Include:
 * Expand/collapse patient rows to view their files.
 * File checkbox selection.
 * Pagination support for file lists.
 * Integration with the ToURL component for generating download links.
 */
import React, { useEffect, useRef, useState } from 'react';
import FileTitle from './FileTitle';
import PatientRow from './PaitentRow';
import FileItem from './FileItem';
import {
  Table, TableBody, TableRow, TableCell,
  TableContainer, Stack, Box,
  IconButton, Collapse, Typography, Chip,
} from '@mui/material';
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react';
import { corePalette } from '../../Themes/colours';
import { MAXHEIGHT, FILES_PAGESIZE } from '../../Constants/Common/Dimensions.constants';
import CustomButton from '../../Components/Common/Button';
import PatientTableColGroup from './MyDesign';
import { ToURL } from './toURL'
import CustomTypography from '../Common/Typography';
import LoadingAnimation from '../Animations/LoadingAnimation';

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
interface PatientFileListProps {
  loading: boolean;
  hasMore: boolean;
  loadmore: () => void;
  patientList?: any[];
  patientFiles: PatientFiles;
  handlePatientFile: (filePage: number, patientId: string) => void;
  filterParam: Record<string, any>;
  loadingFile: string;
  toURLRef: React.RefObject<{ handleGetUrl: () => void }>;
  onSelectionChange: (selectedPatients: Set<string>, selectedFiles: Map<string, string[]>, ignoredFiles: Map<string, string[]>) => void;
}

export default function PatientFileList({
  loading,
  hasMore,
  loadmore,
  patientList = [],
  patientFiles,
  handlePatientFile,
  filterParam,//filter parameters
  loadingFile,
  toURLRef,
  onSelectionChange,
}: PatientFileListProps) {
  const [fileNumber, setFileNumber] = useState<{ [id: string]: number }>({});
  const [selectedPatients, setSelectedPatients] = useState<Set<string>>(new Set());
  const [expandedPatientIds, setExpandedPatientIds] = useState<Set<string>>(new Set());
  const [selectedFiles, setSelectedFiles] = useState<Map<string, string[]>>(new Map());
  const [ignoredFiles, setIgnorededFiles] = useState<Map<string, string[]>>(new Map());
  const [reselect, setReselect] = useState<Set<string>>(new Set());
  useEffect(() => {
    onSelectionChange(selectedPatients, selectedFiles, ignoredFiles);
  }, [selectedPatients, selectedFiles, ignoredFiles, onSelectionChange]);

  const handleCheckboxChange = (id: string) => {
    setSelectedPatients(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });

    setSelectedFiles(prev => {
      const newMap = new Map(prev);
      newMap.delete(id);
      return newMap;
    });
    setIgnorededFiles(prev => {
      const newMap = new Map(prev);
      newMap.delete(id);
      return newMap;
    });

    setReselect(prev => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
  };

  // Expand/collapse for a patient's row.
  const handleToggleExpand = (id: string) => {
    setExpandedPatientIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else { newSet.add(id); }
      return newSet;
    });
  };
  // IgnoreFiles changed monitor
  useEffect(() => {
    setIgnorededFiles(prev => {
      const next = new Map(prev);
      let changed = false;
      for (const [pid, ignoredList] of prev.entries()) {
        const patient = patientList.find(p => p.patient_id === pid);
        if (patient && ignoredList.length === patient.file_count) {
          next.delete(pid);
          changed = true;
          setReselect(prevReselect => {
            const newSet = new Set(prevReselect);
            newSet.delete(pid);
            return newSet;
          });
        }
      }
      return changed ? next : prev;
    });
  }, [ignoredFiles, patientList]);

  // Update checked files from IgnorededFiles and SelectedFiles.
  const updateSelectedFile = (
    check: boolean,
    pid: string,
    fid: string,
    filenumber: number,
    ignored: Map<string, string[]>,
  ) => {
    setSelectedFiles(prev => {
      const next = new Map(prev);
      const list = next.get(pid) ?? [];
      let updatedList: string[];
      const ignoredList = ignored.get(pid) ?? [];
      if (check) {
        if (ignoredList.includes(fid)) {
          setIgnorededFiles(prevIgnored => {
            const ignoredNext = new Map(prevIgnored);
            if (ignoredNext.has(pid)) {
              const filteredIgnored = ignoredNext.get(pid)!.filter(id => id !== fid);
              if (filteredIgnored.length === 0) {
                ignoredNext.delete(pid);
                if (reselect.has(pid)) {
                  setSelectedPatients(prev => {
                    const newSet = new Set(prev);
                    newSet.add(pid);
                    return newSet;
                  });
                }
              } else {
                ignoredNext.set(pid, filteredIgnored);
              }
            }
            return ignoredNext;
          });
          return next;
        }

        if (reselect.has(pid)) {
          setSelectedPatients(prevPatients => {
            const newSet = new Set(prevPatients);
            newSet.add(pid);
            return newSet;
          });

          if (!list.includes(fid)) {
            updatedList = [...list, fid];
            next.set(pid, updatedList);
          } else {
            updatedList = list;
          }

          setIgnorededFiles(prevIgnored => {
            const ignoredNext = new Map(prevIgnored);
            if (ignoredNext.has(pid)) {
              const filteredIgnored = ignoredNext.get(pid)!.filter(id => id !== fid);
              if (filteredIgnored.length === 0) {
                ignoredNext.delete(pid);
              } else {
                ignoredNext.set(pid, filteredIgnored);
              }
            }
            return ignoredNext;
          });

          if (updatedList.length === filenumber) {
            setReselect(prev => {
              const newSet = new Set(prev);
              newSet.delete(pid);
              return newSet;
            });
            setIgnorededFiles(prevIgnored => {
              const ignoredNext = new Map(prevIgnored);
              ignoredNext.delete(pid);
              return ignoredNext;
            });
            next.delete(pid);
          }

          return next;
        }

        if (!list.includes(fid)) {
          updatedList = [...list, fid];
          next.set(pid, updatedList);
        } else {
          updatedList = list;
        }

        setIgnorededFiles(prevIgnored => {
          const ignoredNext = new Map(prevIgnored);
          if (ignoredNext.has(pid)) {
            const filteredIgnored = ignoredNext.get(pid)!.filter(id => id !== fid);
            if (filteredIgnored.length === 0) {
              ignoredNext.delete(pid);
            } else {
              ignoredNext.set(pid, filteredIgnored);
            }
          }
          return ignoredNext;
        });

        if (updatedList.length === filenumber) {
          handleCheckboxChange(pid);
          next.delete(pid);
        }

      } else {
        updatedList = list.filter(id => id !== fid);
        if (updatedList.length === 0) {
          next.delete(pid);
        } else {
          next.set(pid, updatedList);
        }

        if (selectedPatients.has(pid) || reselect.has(pid)) {
          setReselect(prev => {
            const newSet = new Set(prev);
            newSet.add(pid);
            return newSet;
          });

          setIgnorededFiles(prevIgnored => {
            const ignoredNext = new Map(prevIgnored);
            const ignoredList = ignoredNext.get(pid) ? [...ignoredNext.get(pid)!] : [];
            if (!ignoredList.includes(fid)) {
              ignoredList.push(fid);
              ignoredNext.set(pid, ignoredList);
            }
            return ignoredNext;
          });

          setSelectedPatients(prev => {
            const newSet = new Set(prev);
            newSet.delete(pid);
            return newSet;
          });
        } else {
          setIgnorededFiles(prevIgnored => {
            const ignoredNext = new Map(prevIgnored);
            if (ignoredNext.has(pid)) {
              const filteredIgnored = ignoredNext.get(pid)!.filter(id => id !== fid);
              if (filteredIgnored.length === 0) {
                ignoredNext.delete(pid);
              } else {
                ignoredNext.set(pid, filteredIgnored);
              }
            }
            return ignoredNext;
          });
        }
      }
      return next;
    });
  };

  // Handle select/deselect all patients. 
  const allChecked = patientList.length > 0 && selectedPatients.size === patientList.length;
  const isrowSelect = selectedPatients.size > 0 && !allChecked;
  const handleToggleAll = () => {
    if (allChecked) {
      setSelectedPatients(() => new Set());
      setIgnorededFiles(() => new Map());
      setSelectedFiles(() => new Map());
      setReselect(() => new Set());
    } else {
      const allIds = new Set(patientList.map(p => p.patient_id));
      setSelectedPatients(() => allIds);
      setIgnorededFiles(() => new Map());
      setSelectedFiles(() => new Map());
      setReselect(() => new Set());
    }
  };

  useEffect(() => {
    if (Object.keys(patientFiles).length === 0) {
      setExpandedPatientIds(new Set());
      setFileNumber({});
    }
  }, [patientFiles]);



  // Determine checkbox should be checked.
  const isFileChecked = (isChecked: boolean, wasChecked: boolean, pid: string, fid: string) => {
    let isIgnored = false;
    let isWanted = false;
    let noIgnored = ignoredFiles.size;
    const ignoredPid = ignoredFiles.has(pid);
    const ignoredFid = ignoredFiles.get(pid);
    const wantedPid = selectedFiles.has(pid);
    const wanteddFid = selectedFiles.get(pid);
    if (ignoredPid) { isIgnored = ignoredFid?.includes(fid) ?? false; }
    if (wantedPid) { isWanted = wanteddFid?.includes(fid) ?? false; }
    if (ignoredPid) { isIgnored = ignoredFid?.includes(fid) ?? false; }
    if (isWanted) { return true; }
    if (isChecked && !isIgnored) { return true; }
    if (isChecked && isIgnored) { return false; }
    if (!isChecked && wasChecked) {
      if (isIgnored) { return false; }
      if (noIgnored !== 0) { return true; }
    }
    return false;
  };
  // select indeterminate for checkbox
  const isAnySelected = (id: string, fileCount: number) => {
    const selectedCount = selectedFiles.get(id)?.length || 0;
    const ignoredCount = ignoredFiles.get(id)?.length || 0;
    return (selectedCount > 0 && selectedCount < fileCount) ||
      (ignoredCount > 0 && ignoredCount < fileCount);
  };

  const isFileSelected = patientList.some(patient =>
    isAnySelected(patient.patient_id, patient.file_count)
  );

  // Sub-component about patient row with basic info and checkbox, expandable section with paginated file list.
  const PatientItem = ({ patient }: { patient: any }) => {
    const id = patient.patient_id;
    const isChecked = selectedPatients.has(id);
    const wasChecked = reselect.has(id);
    const isOpen = expandedPatientIds.has(id);
    const page = fileNumber[id];
    const start = (page - 1) * FILES_PAGESIZE + 1;
    const end = Math.min(start + (FILES_PAGESIZE - 1), patient.file_count);
    const ispartFile = isAnySelected(id, patient.file_count);

    return (
      <>
        <PatientRow
          id={id}
          patient={patient}
          isChecked={isChecked}
          ispartFile={ispartFile}
          onToggle={handleCheckboxChange}
        />
        <TableRow>
          <TableCell colSpan={8} sx={{ padding: 0, border: "none" }}>
            <Box display="flex" alignItems="center" bgcolor={corePalette.grey30} height="36px" pl={2} gap={1}>
              <CustomTypography fontStyle="Small" fontFamily="Roboto" variant="label" color={'223C4D'}>Files</CustomTypography>
              <Chip
                key={patient.file_count}
                label={
                  <CustomTypography
                    variant="label"
                    fontWeight="regular"
                    truncate
                    style={{
                      color: corePalette.offBlack200,
                    }}
                  >
                    {patient.file_count}
                  </CustomTypography>
                }
                sx={{
                  backgroundColor: corePalette.grey50,
                  width: '40px',
                  height: '20px',
                }}
              />
              <IconButton data-testid={`expand-${id}`} onClick={() => {
                handleToggleExpand(id);
                if (fileNumber[id]) {
                  const { [id]: _, ...rest } = fileNumber;
                  setFileNumber(rest);
                  handlePatientFile(0, id);
                } else {
                  setFileNumber({ ...fileNumber, [id]: 1 });
                  handlePatientFile(1, id);
                }
              }}>
                {isOpen ? <ChevronUp /> : <ChevronDown />}
              </IconButton>
            </Box>
            <Collapse in={isOpen} timeout="auto" unmountOnExit>
              <Box
                bgcolor="corePalette.grey50"
                sx={{
                  maxHeight: 250,
                  minHeight: 250,
                  display: 'flex',
                  flexDirection: 'column',
                  bgcolor: corePalette.grey30,
                }}
              >
                {loadingFile == id &&
                  <Box
                    display="flex"
                    flexDirection="row"
                    alignItems="center"
                    width="100%"
                    height="600px"
                    bgcolor={corePalette.grey30}
                  >
                    <LoadingAnimation msg="Loading..." />
                  </Box>
                }
                {!(loadingFile == id) && <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
                  <Table style={{ width: '100%', tableLayout: 'fixed' }}>
                    <PatientTableColGroup />
                    <TableBody>
                      {patientFiles[id]?.map((file) => (
                        <FileItem
                          key={file.id}
                          file={file}
                          checked={isFileChecked(isChecked, wasChecked, patient.patient_id, file.id)}
                          onChange={(_, checked) => {
                            updateSelectedFile(checked, patient.patient_id, file.id, patient.file_count, ignoredFiles);
                          }}
                        />
                      ))}
                    </TableBody>
                  </Table>
                </Box>}
                <Box
                  display="flex"
                  justifyContent="flex-end"
                  alignItems="center"
                  width="100%"
                  sx={{ flexShrink: 0, p: 1 }}
                  height={40}
                  bgcolor={corePalette.grey30}
                >
                  <CustomTypography style={{ width: '100px' }} variant='bodyRegular' data-testid={`pagination-${id}`}>
                    {start} - {end} of {patient.file_count}
                  </CustomTypography>
                  <CustomButton
                    label=""
                    variant="subtle"
                    size="small"
                    startIcon={<ChevronLeft />}
                    disabled={(fileNumber[id] || 0) < 2}
                    onClick={() => {
                      handlePatientFile(fileNumber[id] - 1, id);
                      setFileNumber(prev => ({ ...prev, [id]: (prev[id] || 0) - 1 }));
                    }}
                  >
                    <ChevronLeft />
                  </CustomButton>
                  <CustomButton
                    label=""
                    variant="subtle"
                    size="small"
                    startIcon={<ChevronRight />}
                    disabled={(fileNumber[id] || 0) >= Math.ceil(patient.file_count / FILES_PAGESIZE)}
                    onClick={() => {
                      handlePatientFile(fileNumber[id] + 1, id);
                      setFileNumber(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
                    }}
                  />
                </Box>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      </>
    );
  };

  const tableContainerRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const scrollEl = tableContainerRef.current;
    if (!scrollEl) return;
    const onScroll = () => {
      if (scrollEl.scrollHeight - scrollEl.scrollTop <= scrollEl.clientHeight + 10 && !loading && hasMore) {
        loadmore();
      }
    };
    scrollEl.addEventListener('scroll', onScroll);
    return () => {
      scrollEl.removeEventListener('scroll', onScroll);
    };
  }, [loading, hasMore]);

  useEffect(() => {
    setIgnorededFiles(new Map());
    setSelectedFiles(new Map());
    setSelectedPatients(new Set());
  }, [filterParam]);

  return (
    <Stack spacing={2}>
      <ToURL ref={toURLRef} UrLParam={{ allChecked, filterParam, selectedPatients, ignoredFiles, selectedFiles }} />
      <Table sx={{ width: '100%', tableLayout: 'fixed', minWidth: '900px' }}>
        <PatientTableColGroup />
        <TableBody>
          <FileTitle isSelectAll={allChecked} onSelectAllChange={handleToggleAll} ispartSelect={isFileSelected || isrowSelect} checkboxDataCy="file-title-checkbox"/>
        </TableBody>
      </Table>
      <TableContainer ref={tableContainerRef}
        sx={{ width: '100%', minWidth: '900px', maxHeight: MAXHEIGHT, overflow: 'auto', }}
      >
        <Table
          sx={{ width: '100%', tableLayout: 'fixed', }}
        >
          <PatientTableColGroup />
          <TableBody>
            {patientList.map(patient => (
              <PatientItem key={patient.patient_id} patient={patient} />
            ))}
          </TableBody>
        </Table>
        {loading && (<Typography align="center" mt={2}> Loading... </Typography>)}
        {!hasMore && !loading && (<Typography align="center" mt={2} color="gray"> End of list. </Typography>)}
      </TableContainer>
    </Stack>
  );
}