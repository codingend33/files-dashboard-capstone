/**
 * This component renders a styled "Get URL" button used in the SearchBar.
 */
import { Button } from '@mui/material';
import SystemUpdateAltIcon from '@mui/icons-material/SystemUpdateAlt';
import { useTheme } from '@mui/material/styles';

interface GetURLProps {
  onClick: () => void;
  disabled?: boolean;
  hasSelectedFiles?: boolean;
}

export default function DownloadURl({ 
  onClick, 
  disabled = false,
  hasSelectedFiles = false
}: GetURLProps): JSX.Element {
  const theme = useTheme();
  
  return (
    <Button data-cy="get-url"
      variant="text"
      startIcon={<SystemUpdateAltIcon />}
      disabled={disabled}
      sx={{
        color: hasSelectedFiles ? theme.palette.success.main : 'grey.500',
        border: 'none',
        backgroundColor: 'transparent',
        '&:hover': {
          backgroundColor: hasSelectedFiles ? theme.palette.success.light : 'grey.300',
          border: 'none',
        },
        textTransform: 'none',
        '&.Mui-disabled': {
          color: 'grey.400',
        }
      }}
      onClick={() => {
        if (!disabled) {
          onClick();
        }
      }}
    >
      Get URL
    </Button>
  );
}