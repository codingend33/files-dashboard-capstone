import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import FileItem from '../../Components/Display/FileItem';

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(global as any).ResizeObserver = ResizeObserver;

describe('FileItem component', () => {
  const mockFile = {
    id: 'file1',
    name: 'test.bam',
    study: 'Prism',
    genome: 'hs38',
    file_type: ['BAM'],
    data_types: ['GVCF'],
    size: '123',
    sequencing: 'RNA,WGS',
  };

  const mockOnChange = jest.fn();

  beforeEach(() => {
    mockOnChange.mockClear();
  });

  it('renders file fields correctly', () => {
    render(<FileItem file={mockFile} checked={false} onChange={mockOnChange} />);

    const row = screen.getByText('Prism').closest('tr');
    expect(row).toBeTruthy();
    const withinRow = within(row!);

    expect(withinRow.getAllByText(/test\.bam/i).length).toBeGreaterThanOrEqual(1);
    expect(withinRow.getByText('Prism')).toBeInTheDocument();
    expect(withinRow.getByText('hs38')).toBeInTheDocument();
    expect(withinRow.getByText('123')).toBeInTheDocument();

    expect(withinRow.getAllByText('BAM').length).toBeGreaterThanOrEqual(1);
    expect(withinRow.getAllByText('GVCF').length).toBeGreaterThanOrEqual(1);

    expect(withinRow.getByText('RNA,WGS')).toBeInTheDocument();

  });

  it('renders a checked checkbox', () => {
    const { getByRole } = render(
      <FileItem file={mockFile} checked={true} onChange={mockOnChange} />
    );
    const checkbox = getByRole('checkbox') as HTMLInputElement;
    expect(checkbox.checked).toBe(true);
  });

  it('renders an unchecked checkbox', () => {
    const { getByRole } = render(
      <FileItem file={mockFile} checked={false} onChange={mockOnChange} />
    );
    const checkbox = getByRole('checkbox') as HTMLInputElement;
    expect(checkbox.checked).toBe(false);
  });

  it('calls onChange with correct arguments if checkbox is clicked', () => {
    const { getByRole } = render(
      <FileItem file={mockFile} checked={false} onChange={mockOnChange} />
    );
    const checkbox = getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(mockOnChange).toHaveBeenCalledWith('file1', true);
  });
});
