/**
 * A floating hover card component that displays information used at PatientRow.
 */
import React from 'react';
import { createPortal } from 'react-dom';
import { Paper, Divider } from '@mui/material';
import CustomTypography from '../Common/Typography';
import { corePalette } from "../../Themes/colours";
const HoverCard = ({
  anchorEl,
  type,
  name,
}: {
  anchorEl: HTMLElement;
  type: string;
  name: string;
}) => {
  const [pos, setPos] = React.useState<{ top: number; left: number }>({ top: 0, left: 0 });

  React.useEffect(() => {
    if (anchorEl) {
      const rect = anchorEl.getBoundingClientRect();
      setPos({
        top: rect.bottom + window.scrollY - 15, 
        left: rect.left + window.scrollX + 10 ,
      });
    }
  }, [anchorEl]);

  // Render card at dynamically positioned coordinates
  return createPortal(
    <div
      style={{
        position: 'absolute',
        top: pos.top,
        left: pos.left,
        zIndex: 2000,
      }}
    >
      <Paper
        sx={{
          borderRadius: 2,
          padding: 2,
          display: 'flex',
          flexDirection: 'column',
          width: 'fit-content',
          backgroundColor: corePalette.white,
        }}
      >
        <CustomTypography variant="titleRegular" fontWeight="bold" fontSize="Small">
          {type}
        </CustomTypography>
        <Divider sx={{ my: 1 }} />
        <CustomTypography variant="titleRegular" fontWeight="bold" fontSize="Small">
          {name}
        </CustomTypography>
      </Paper>
    </div>,
    document.body
  );
};

export default HoverCard;
