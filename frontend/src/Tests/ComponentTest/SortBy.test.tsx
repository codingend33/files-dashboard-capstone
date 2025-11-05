import SortBy from '../../Components/SearchBar/SortBy';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';

describe('SortBy Component', () => {
  const renderWithTheme = (component: React.ReactElement) => {
    const theme = createTheme();
    return render(<ThemeProvider theme={theme}>{component}</ThemeProvider>);
  };

  let setSortOptionMock: jest.Mock;

  beforeEach(() => {
    setSortOptionMock = jest.fn();
    renderWithTheme(<SortBy setSortOption={setSortOptionMock} />);
  });

  it('should not have any option selected initially', () => {
    fireEvent.click(screen.getByRole('button', { name: /sort by/i }));
    const radios = screen.getAllByRole('radio');
    radios.forEach(radio => {
      expect(radio).not.toBeChecked();
    });
  });

  it('renders Sort by button', () => {
    expect(screen.getByRole('button', { name: /sort by/i })).toBeInTheDocument();
  });

  it('opens the menu on button click', () => {
    fireEvent.click(screen.getByRole('button', { name: /sort by/i }));
    expect(screen.getByRole('menu')).toBeVisible();
  });

  it('displays all sorting options', () => {
    fireEvent.click(screen.getByRole('button', { name: /sort by/i }));
    const options = screen.getAllByText(/create date|file size/i);
    expect(options.length).toBeGreaterThan(0);
  });

  it('selects an option and calls setSortOption', async () => {
    fireEvent.click(screen.getByRole('button', { name: /sort by/i }));
    const radios = screen.getAllByRole('radio');
    fireEvent.click(radios[0]);

    await waitFor(() => {
      expect(setSortOptionMock).toHaveBeenCalledWith('dateAsc');
    });
  });

  it('deselects same option on second click and clears selection', async () => {
    // Select option
    fireEvent.click(screen.getByRole('button', { name: /sort by/i }));
    const radios = screen.getAllByRole('radio');
    fireEvent.click(radios[0]);

    await waitFor(() => {
      expect(setSortOptionMock).toHaveBeenCalledWith('dateAsc');
    });

    // Deselect same option
    fireEvent.click(screen.getByRole('button', { name: /sort by/i }));
    fireEvent.click(radios[0]);

    await waitFor(() => {
      expect(setSortOptionMock).toHaveBeenCalledWith('');
    });
  });

  it('closes menu after selection', async () => {
    fireEvent.click(screen.getByRole('button', { name: /sort by/i }));
    const menu = screen.getByRole('menu');
    fireEvent.click(screen.getAllByRole('radio')[1]);

    await waitFor(() => {
      expect(menu).not.toBeVisible();
    });
  });
});