/**
 * SearchBar component for the FileTracker page.
 * Includes search input, filter dropdowns (data type, file type, file size), sort options, and download button.
 * Also displays the number of loaded patient rows.
 */
import { Box, styled } from '@mui/material';
import { useState, useEffect } from 'react';
import { SEARCH_HEIGHT } from '../../Constants/Common/Dimensions.constants';
import SearchBy from './Search';
import Filter from './Filter';
import SortBy from './SortBy';
import { Divider } from '@mui/material';
import DownloadURl from './GetURL';
import { useBaseSDK } from '../../Contexts/BaseSDKContext';
import { corePalette } from "../../Themes/colours";

const SearchWrapper = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'flex-start',
  width: '90vw',
  minWidth:'900px',
  height: SEARCH_HEIGHT,
  borderRadius: '0 0 16px 16px',
  boxShadow: 'none',
  backgroundColor: theme.colours.core.white,
  marginTop: '30px',
  gap: '10px', 
  color: theme.palette.text.primary,
}));

const StrokeDivider = styled(Divider)(() => ({
  borderColor: corePalette.offBlack100,
  borderWidth: '1px',
  borderStyle: 'solid',
  opacity: 0.6,   
  margin: '1rem 0',
  height: '60%',
}));

interface SearchBarProps {
  setSortOption: (value: string) => void;
  setfileSize: (value: [number, number]) => void;
  setDataType: (value: string[]) => void;
  setFileType: (value: string[]) => void;
  setSearchId: (value: string) => void;
  patientCount: [number, number];
  onGetURLClick: () => void;
  hasSelectedFiles: boolean;
}

export default function SearchBar({
  setSortOption,
  setfileSize,
  setDataType,
  setFileType,
  setSearchId,
  patientCount,
  onGetURLClick,
  hasSelectedFiles,
}: SearchBarProps): JSX.Element {
  
  const [subMenus, setSubMenu] = useState<{ [key: number]: string[] }>({});
  const { filters } = useBaseSDK();
  // Get the data type and file type for filter
  useEffect(() => {
    filters.getFilterOptions()
    .then(({ filterItems }) => {
      setSubMenu(filterItems);
    });
  }, []); 

  return (
    <SearchWrapper>
      <Box  display="flex" alignItems="center" sx={{ gap: '10px',margin: '20px', width:'100%', height: '100%' }}>
        <SearchBy setSearchId={setSearchId} clearable />
        <StrokeDivider />
        {(Object.keys(subMenus).length != 0) && <Filter
          setfileSize={setfileSize}
          setDataType={setDataType}
          setFileType={setFileType}
          subMenus={subMenus}
        />}
        <SortBy setSortOption={setSortOption} />
        <Box flexGrow={1} />
        {patientCount[0]} of {patientCount[1]} rows loaded
        <StrokeDivider />
        <DownloadURl data-cy="get-url" onClick={onGetURLClick} disabled={!hasSelectedFiles} hasSelectedFiles={hasSelectedFiles}
        />
      </Box>
    </SearchWrapper>
  );
};
