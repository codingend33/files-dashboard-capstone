/**
 * Defines the structure and styling of a single row in the patient summary table.
 */
import { styled, TableRow, TableCell, Checkbox } from '@mui/material';
import CustomTypography from '../Common/Typography';
import TypeLabel from './TypeLabel';
import { corePalette } from "../../Themes/colours";
import React from 'react';
import HoverCard from './HoverCard'

const PRowWrapper = styled(TableCell)(({}) => ({
  minHeight: '58px',
  height: '5vh',
  backgroundColor: corePalette.white,
  px: '5px', whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  border: 'none',
}));

const Filename = ({ id, children }: { id: string; children: React.ReactNode }) => {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);

  return (
    <PRowWrapper
      padding="normal"
      onMouseEnter={(e) => setAnchorEl(e.currentTarget)}
      onMouseLeave={() => setAnchorEl(null)}
    >
      <CustomTypography variant="titleRegular" fontWeight="bold" fontSize="Medium">
        {children}
      </CustomTypography>
      {anchorEl && <HoverCard anchorEl={anchorEl} type="Patient ID(s)" name={id} />}
    </PRowWrapper>
  );
};

const RowLabel = ({ children }) => (
  <PRowWrapper padding="normal" >
    <CustomTypography variant="bodyRegular" fontSize={"Defualt"}>
      {children}
    </CustomTypography>
  </PRowWrapper>
);

// Patient row component for checkbox and content
function PatientRowComponent({ id, patient, isChecked, onToggle, ispartFile }) {
  return (
    <TableRow key={id} data-testid="patient_row">
      <TableCell padding="checkbox" sx={{
        backgroundColor: corePalette.white,
        border: 'none',
        pl: 1.5,
      }}>
        <Checkbox 
          checked={isChecked} 
          indeterminate={ispartFile}
          onChange={() => onToggle(id)}
          inputProps={{ "data-cy": `patient-checkbox-${id}` } as React.InputHTMLAttributes<HTMLInputElement>}
          />
          </TableCell>
      <Filename id={id}>Patient ID(s): {id}</Filename>
      <RowLabel>{patient.study}</RowLabel>
      <RowLabel>{patient.genome}</RowLabel>
      <RowLabel>
        <TypeLabel
          items={patient.file_types.split(',').map(s => s.trim()).filter(s => s !== '' && s !== '0')}
          title="FILE TYPE(S)"
          variant="patient"
        />
      </RowLabel>
      <RowLabel>
        <TypeLabel
          items={patient.data_types.split(',').map(s => s.trim()).filter(s => s !== '' && s !== '0')}
          title="DATA TYPE(S)"
          variant="patient"
        />
      </RowLabel>
      <RowLabel>{patient.total_size}</RowLabel>
      <RowLabel>{patient.sequencing}</RowLabel>
    </TableRow>
  );
}
const PatientRow = React.memo(PatientRowComponent);
export default PatientRow;