/**
 * This component renders a single row of patient file data. 
 */
import { styled, TableRow, TableCell, Checkbox } from '@mui/material';
import CustomTypography from '../Common/Typography';
import TypeLabel from './TypeLabel';
import { corePalette } from "../../Themes/colours";

// A TableCell with a custom PatientRow style.
const PatientRow = styled(TableCell)(() => ({
  minHeight: '62px',
  height: '6vh',
  backgroundColor: corePalette.grey30,
  px: '5px', whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  border: 'none',
}));


// FilesLabel component is used to display the style of table cells.
const FilesLabel = ({ children }) => (
  <PatientRow padding="normal" >
    <CustomTypography variant="label">
      {children}
    </CustomTypography>
  </PatientRow>
);

// Main component: Table rows used to display individual file items and contents.
export default function FileItem({ file, checked, onChange }) {
  return (
    <TableRow sx={{ border: 'none' }} data-testid="file-row">
      <TableCell padding="checkbox" sx={{ border: 'none', backgroundColor: corePalette.grey30, pl: 1.5 }} >
        <Checkbox
          data-testid="file-checkbox"
          data-cy={`file-checkbox-box-${file.id}`}
          checked={checked}
          onChange={(e) => {
            onChange(file.id, e.target.checked);
          }}
          inputProps={{ "data-cy": `file-checkbox-${file.id}`,id: `file-checkbox-${file.id}` } as React.InputHTMLAttributes<HTMLInputElement>}
          //inputProps={{ "data-cy": `file-checkbox-${file.id}` } as React.InputHTMLAttributes<HTMLInputElement>}
        />
      </TableCell>
      <FilesLabel>
        <TypeLabel
          items={[file.name]}
          title="FILE NAMES"
          variant="filename" />
      </FilesLabel>
      <FilesLabel>{file.study}</FilesLabel>
      <FilesLabel>{file.genome}</FilesLabel>
      <FilesLabel>
        <TypeLabel
          items={
            Array.isArray(file.file_type)
              ? file.file_type
              : typeof file.file_type === 'string'
                ? file.file_type.split(',')
                : []
          } title="FILE TYPE(S)"
          variant="file" />
      </FilesLabel>
      <FilesLabel>
        <TypeLabel
          items={
            Array.isArray(file.data_types)
              ? file.data_types
              : typeof file.data_types === 'string'
                ? file.data_types.split(',')
                : []
          } title="DATA TYPE(S)"
          variant="file" />
      </FilesLabel>
      <FilesLabel>{file.size}</FilesLabel>
      <FilesLabel>{file.sequencing}</FilesLabel>
    </TableRow>
  );
}