/**
 * This component renders the header row of the file list table.
*/
import React from 'react';
import { styled, TableRow, TableCell, Checkbox } from '@mui/material';
import CustomTypography from '../Common/Typography';
import { corePalette } from "../../Themes/colours";

interface RowTitleProps {
  isSelectAll: boolean;
  onSelectAllChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  ispartSelect: boolean;
  checkboxDataCy?: string; 
}

const TitleWrapper = styled(TableCell)(({ }) => ({
  minHeight: '66px',
  height: '1vh',
  backgroundColor: corePalette.grey10,
  px: '1px', whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  border: 'none',
}));

const TitleLabel = ({ children }) => (
  <TitleWrapper padding="normal" >
    <CustomTypography fontSize="500" fontStyle="Medium" fontFamily="Roboto" variant="label">
      {children}
    </CustomTypography>
  </TitleWrapper>
);

// Renders one row of titles and select all checkbox
export default function FileTitle({ isSelectAll, onSelectAllChange, ispartSelect, checkboxDataCy = 'file-title-checkbox'}: RowTitleProps) {
  return (
    <TableRow>
      <TableCell padding="checkbox" sx={{
        backgroundColor: corePalette.grey10,
        border: 'none',
        pl: 1.5,
      }}>
        <Checkbox data-testid="select-all"
          inputProps={{ "data-cy": checkboxDataCy } as React.InputHTMLAttributes<HTMLInputElement>}
          checked={isSelectAll}
          indeterminate={ispartSelect}
          onChange={onSelectAllChange}
        />
      </TableCell>
      <TitleLabel>FILES</TitleLabel>
      <TitleLabel>STUDY</TitleLabel>
      <TitleLabel>GENOME</TitleLabel>
      <TitleLabel>FILE TYPE(S)</TitleLabel>
      <TitleLabel>DATA TYPE(S)</TitleLabel>
      <TitleLabel>FILE SIZE</TitleLabel>
      <TitleLabel>SEQUENCING</TitleLabel>
    </TableRow>
  );
}