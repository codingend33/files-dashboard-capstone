/**
 * A search bar component with optional clear button.
 */

import { useState, useEffect } from 'react';
import { IconButton, TextField, InputAdornment } from '@mui/material';
import { Search, X } from 'lucide-react';
import { styled } from '@mui/system';

const StyledSearch = styled(TextField)({
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: 'transparent',
    },
    '&:hover fieldset': {
      borderColor: 'transparent',
    },
    '&.Mui-focused fieldset': {
      borderColor: 'transparent',
    },
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%','& input': {
    paddingRight: '5px', 
  },
  },
});

interface SearchProps {
  setSearchId: (id: string) => void;
  clearable?: boolean;
}

export default function SearchBy({ setSearchId, clearable = false }: SearchProps): JSX.Element {
  const [input, setInput] = useState<string>('');
  const [query, setQuery] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setInput(e.target.value);
  };
  // Handle search action
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    setQuery(input);
  };
  // Handle clear button
  const handleClear = (): void => {
    setInput('');
    setQuery('');
    setSearchId('');
  };

  useEffect(() => {
    setSearchId(query);
  }, [query]);

  return (
    <form onSubmit={handleSubmit} role="search">
      <StyledSearch
        type="text"
        value={input}
        onChange={handleChange}
        placeholder="Search"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <IconButton type="submit" size="small" aria-label="search">
                <Search />
              </IconButton>
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <div style={{ width: 20, display: 'flex', justifyContent: 'center' }}>
                {clearable && (
                  <IconButton
                    onClick={handleClear}
                    size="small"
                    aria-label="clear input"
                    sx={{ visibility: input ? 'visible' : 'hidden' }}
                  >
                    <X />
                  </IconButton>
                )}
              </div>
            </InputAdornment>
          )
        }}
      />
    </form>
  );
}
