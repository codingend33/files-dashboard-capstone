/**
 * SortBy component used to sort a file list by date or size,
 * With in ascending or descending order. 
 */
import React, { useState } from 'react';
import {
  Box,
  Menu,
  Radio,
  FormControlLabel,
  FormControl,
} from '@mui/material';
import { ArrowDownUp } from 'lucide-react';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import CustomButton from '../Common/Button';
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { useTheme } from '@mui/material';

type SortByProps = {
  setSortOption: (value: string) => void;
};

const SortBy: React.FC<SortByProps> = ({ setSortOption }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);      
  const [selectedOption, setSelectedOption] = useState<string>('');

  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleOptionClick = (value: string) => {
    if (selectedOption  === value) {
      setSelectedOption('');
      setSortOption('');
    } else {
      setSelectedOption(value);
      setSortOption(value);
    }
    handleClose();
  };

  // Sort options: icon + text
  const options = [
    { 
      value: 'dateAsc',
      label: (
      <Box display="inline-flex" alignItems="flex-end" gap={0.5}>
        Create Date
        <ArrowUpwardIcon fontSize="small" sx={{ position: 'relative'}} />
      </Box>
      ),
      'dataid': 'dateAsc',
    },
    { value: 'dateDesc',
      label: (
      <Box display="inline-flex" alignItems="flex-end" gap={0.5}>
        Create Date 
        <ArrowDownwardIcon fontSize="small" sx={{ position: 'relative'}} />
      </Box>
      ),
      'dataid': 'dateDesc',
    },
    { value: 'sizeAsc',
      label: (
      <Box display="inline-flex" alignItems="flex-end" gap={0.5}>
        File Size
        <ArrowUpwardIcon fontSize="small" sx={{ position: 'relative'}} />
      </Box>
      ),
      'dataid': 'sizeAsc',
    },
    { value: 'sizeDesc',
      label: (
      <Box display="inline-flex" alignItems="flex-end" gap={0.5}>
        File Size
        <ArrowDownwardIcon fontSize="small" sx={{ position: 'relative'}} />
      </Box>
      ),
      'dataid': 'sizeDesc',
    },
  ];
  const theme = useTheme();

  return (
    <Box>
      <CustomButton
        variant="text"
        label="Sort by"
        startIcon={<ArrowDownUp />}
        endIcon={<KeyboardArrowDownIcon />}
        onClick={handleClick}
        style={{ color: theme.palette.text.primary }}
      />

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <FormControl sx={{ px: 2, py: 1 }}>
          {options.map((option) => (
            <FormControlLabel
            key={option.value}
            data-cy={option['dataid']}
              control={
                <Radio
                  checked={selectedOption === option.value}
                  onClick={() => handleOptionClick(option.value)}
                />
              }
              label={option.label}
            />
          ))}
        </FormControl>
      </Menu>
    </Box>
  );
};

export default SortBy;
