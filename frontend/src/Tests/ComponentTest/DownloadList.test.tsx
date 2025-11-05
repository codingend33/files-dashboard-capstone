import React from 'react';
import { render, screen } from '@testing-library/react';
import DownloadList from '../../Components/Display/DownloadList';
import '@testing-library/jest-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';

jest.mock('../../Components/Common/Button', () => ({
    __esModule: true,
    default: ({ label, onClick }: { label: string; onClick?: () => void }) => (
      <button onClick={onClick}>{label}</button>
    )
  }));
  
  jest.mock('../../Components/Common/Typography', () => ({
    __esModule: true,
    default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
  }));
  
  jest.mock('../../Components/Common/ScrollableSection', () => ({
    __esModule: true,
    ScrollableSection: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
  }));
  

describe('DownloadList Component', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    const theme = createTheme();
    return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
  };

  const baseProps = {
    open: true,
    onClose: jest.fn(),
    fileIds: ['f1', 'f2'],
    nameMap: { f1: 'File One', f2: 'File Two' },
    loading: false,
    error: '',
    urlMap: {
      f1: 'http://example.com/1',
      f2: 'http://example.com/2',
    },
    missingIds: new Set<string>(),
  };

  it('renders filenames and copy icon whith URL exists', () => {
    renderWithTheme(
      <DownloadList
        {...baseProps}
        urlMap={{ f1: 'http://example.com/1', f2: 'http://example.com/2' }}
        missingIds={new Set()}
      />
    );
    expect(screen.getByText('File One')).toBeInTheDocument();
    expect(screen.getByText('File Two')).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(4);
  });

  it('renders filenames and warning icon whith file is not exist', () => {
    renderWithTheme(
      <DownloadList
        {...baseProps}
        urlMap={{ f1: 'http://example.com/1' }}
        missingIds={new Set(['f2'])}
      />
    );
    expect(screen.getByText('File Two')).toBeInTheDocument();
    expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
  });

  it('renders buttons', () => {
    renderWithTheme(
      <DownloadList
        {...baseProps}
        urlMap={{ f1: 'http://example.com/1' }}
        missingIds={new Set()}
      />
    );
    expect(screen.getByText(/copy all/i)).toBeInTheDocument();
    expect(screen.getByText(/download as txt file/i)).toBeInTheDocument();
  });
});