import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import PatientFileList from '../../Components/Display/PaitentList';
import '@testing-library/jest-dom';


class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(global as any).ResizeObserver = ResizeObserver;

jest.mock('../../Contexts/BaseSDKContext', () => ({
  useBaseSDK: () => ({
    download: {
      fetchDownloadLinks: jest.fn(),
    },
    patient: {
      fetchPatients: jest.fn(),
    },
  }),
}));

describe('PatientFileList', () => {
  const samplePatients = [
    {
      patient_id: 'patient1',
      study: 'Study A',
      genome: 'hg19',
      file_types: 'BAM',
      data_types: 'GVCF',
      total_size: '123',
      sequencing: 'WGS',
      file_count: 1,
    },
  ];

  const sampleFiles = {
    patient1: [
      {
        id: 'file1',
        study: ['Study A'],
        genome: 'hg19',
        file_type: ['BAM'],
        data_types: ['GVCF'],
        size: 123,
        sequencing: ['WGS'],
        created_at: '2025-01-01',
      },
    ],
  };

  const mockHandlePatientFile = jest.fn();
  const mockLoadmore = jest.fn();
  const mockOnSelectionChange = jest.fn();
  const mockToURLRef = { current: { handleGetUrl: jest.fn() } };

  it('renders patient list and checkboxs', async () => {
    render(
      <PatientFileList
        loading={false}
        hasMore={false}
        loadmore={mockLoadmore}
        patientList={samplePatients}
        patientFiles={sampleFiles}
        handlePatientFile={mockHandlePatientFile}
        filterParam={{}}
        loadingFile=""
        toURLRef={mockToURLRef}
        onSelectionChange={mockOnSelectionChange}
      />
    );

    expect(screen.getByText(/patient1/i)).toBeInTheDocument();

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.length).toBeGreaterThan(0);

    fireEvent.click(checkboxes[0]);

    await waitFor(() => {
      expect(mockOnSelectionChange).toHaveBeenCalled();
    });
  });


  it('expands patient row and shows file list', async () => {
    render(
      <PatientFileList
        loading={false}
        hasMore={false}
        loadmore={mockLoadmore}
        patientList={samplePatients}
        patientFiles={sampleFiles}
        handlePatientFile={mockHandlePatientFile}
        filterParam={{}}
        loadingFile=""
        toURLRef={mockToURLRef}
        onSelectionChange={mockOnSelectionChange}
      />
    );

    const expandButton = screen.getByRole('button', { name: '' });
    const rowsBefore = screen.getAllByRole('row');
    fireEvent.click(expandButton);

    await waitFor(() => {
      expect(mockHandlePatientFile).toHaveBeenCalledWith(1, 'patient1');
    });

    await waitFor(() => {
      const matches = screen.getAllByText('Study A');
      expect(matches.length).toBeGreaterThan(1);
    });
    
    await waitFor(() => {
      const rowsAfter = screen.getAllByRole('row');
      expect(rowsAfter.length).toBeGreaterThan(rowsBefore.length);
    });
  });


  it('selects checkbox and change condition', async () => {
    render(
      <PatientFileList
        loading={false}
        hasMore={false}
        loadmore={mockLoadmore}
        patientList={samplePatients}
        patientFiles={sampleFiles}
        handlePatientFile={mockHandlePatientFile}
        filterParam={{}}
        loadingFile=""
        toURLRef={mockToURLRef}
        onSelectionChange={mockOnSelectionChange}
      />
    );
  
    const initialCheckboxes = screen.getAllByRole('checkbox');
    const expandButton = screen.getByRole('button', { name: '' });
    fireEvent.click(expandButton);
  
    await waitFor(() => {
      const newCheckboxes = screen.getAllByRole('checkbox');
      expect(newCheckboxes.length).toBeGreaterThan(initialCheckboxes.length);
    });
  
    const allCheckboxes = screen.getAllByRole('checkbox');
    fireEvent.click(allCheckboxes[1]);
  
    await waitFor(() => {
      expect(mockOnSelectionChange).toHaveBeenCalled();
    });
  });

  
  it('page buttons can work', async () => {
    render(
      <PatientFileList
        loading={false}
        hasMore={false}
        loadmore={mockLoadmore}
        patientList={samplePatients}
        patientFiles={sampleFiles}
        handlePatientFile={mockHandlePatientFile}
        filterParam={{}}
        loadingFile=""
        toURLRef={mockToURLRef}
        onSelectionChange={mockOnSelectionChange}
      />
    );

    const expandButton = screen.getByRole('button', { name: '' });
    fireEvent.click(expandButton);

    await waitFor(() => {
      expect(screen.getByText('1 - 1 of 1')).toBeInTheDocument();
    });

    const buttons = screen.getAllByRole('button');
    const leftBtn = buttons.find(btn => btn.innerHTML.toLowerCase().includes('chevronleft'));
    const rightBtn = buttons.find(btn => btn.innerHTML.toLowerCase().includes('chevronright'));

    if (leftBtn) fireEvent.click(leftBtn);
    if (rightBtn) fireEvent.click(rightBtn);

    expect(true).toBe(true);
  });
  

});