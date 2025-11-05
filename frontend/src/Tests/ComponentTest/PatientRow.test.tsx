import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PatientRow from '../../Components/Display/PaitentRow';
import '@testing-library/jest-dom';

jest.mock('../../Components/Display/HoverCard', () => () => <div data-testid="hover-card">MockHoverCard</div>);

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(global as any).ResizeObserver = ResizeObserver;


describe('PatientRow Component', () => {
  const mockPatient = {
    study: 'TestStudy',
    genome: 'hg38',
    file_types: 'BAM, MAF',
    data_types: 'GVCF',
    total_size: '456',
    sequencing: 'RNA,WGS'
  };

  const mockToggle = jest.fn();

  beforeEach(() => {
    mockToggle.mockClear();
  });

  it('renders patient row fields', () => {
    render(
      <table>
        <tbody>
          <PatientRow
            id="patient123" patient={mockPatient} isChecked={false} ispartFile={false} onToggle={mockToggle}
          />
        </tbody>
      </table>
    );

    expect(screen.getByText('Patient ID(s): patient123')).toBeInTheDocument();
    expect(screen.getByText('TestStudy')).toBeInTheDocument();
    expect(screen.getByText('hg38')).toBeInTheDocument();
    expect(screen.getByText('456')).toBeInTheDocument();
    expect(screen.getByText('RNA,WGS')).toBeInTheDocument();
    expect(screen.getAllByText('BAM').length).toBeGreaterThan(0);
    expect(screen.getAllByText('MAF').length).toBeGreaterThan(0);
    expect(screen.getAllByText('GVCF').length).toBeGreaterThan(0);

    });

  it('checkbox', () => {
    const { rerender } = render(
      <table>
        <tbody>
          <PatientRow id="patient123" patient={mockPatient} isChecked={true} ispartFile={true} onToggle={mockToggle}
          />
        </tbody>
      </table>
    );

    const checkbox = screen.getByRole('checkbox') as HTMLInputElement;
    expect(checkbox.checked).toBe(true);

    rerender(
      <table>
        <tbody>
          <PatientRow id="patient123" patient={mockPatient} isChecked={false} ispartFile={false} onToggle={mockToggle}
          />
        </tbody>
      </table>
    );

    expect(checkbox.checked).toBe(false);
    expect(checkbox.indeterminate).toBe(false);
  });

  it('calls onToggle when checkbox is clicked', () => {
    render(
      <table>
        <tbody>
          <PatientRow
            id="patient123" patient={mockPatient} isChecked={false} ispartFile={false} onToggle={mockToggle}
          />
        </tbody>
      </table>
    );

    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(mockToggle).toHaveBeenCalledWith('patient123');
  });
});
