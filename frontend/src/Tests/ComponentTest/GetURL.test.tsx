import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import DownloadURl from '../../Components/SearchBar/GetURL';
import '@testing-library/jest-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';

describe('GetURL Component', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    const theme = createTheme();
    return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
  };

  it('show the Get URL button', () => {
    renderWithTheme(<DownloadURl onClick={() => {}} />);
    expect(screen.getByRole('button', { name: /get url/i })).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = jest.fn();
    renderWithTheme(<DownloadURl onClick={handleClick} />);
    fireEvent.click(screen.getByRole('button', { name: /get url/i }));
    expect(handleClick).toHaveBeenCalled();
  });

  it('does not call onClick when disabled (no file selected)', () => {
    const handleClick = jest.fn();
    renderWithTheme(<DownloadURl onClick={handleClick} disabled />);
    fireEvent.click(screen.getByRole('button', { name: /get url/i }));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('turns green when files are selected', () => {
    renderWithTheme(<DownloadURl onClick={() => {}} hasSelectedFiles />);
    const button = screen.getByRole('button', { name: /get url/i });
    expect(button).toBeEnabled();
  });

  it('not active when disabled', () => {
    renderWithTheme(<DownloadURl onClick={() => {}} disabled />);
    const button = screen.getByRole('button', { name: /get url/i });
    expect(button).toBeDisabled();
  });
});
