import SearchBy from '../../Components/SearchBar/Search';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

describe('SearchBy', () => {
  it('updates input value on change', () => {
    const setSearchId = jest.fn();
    render(<SearchBy setSearchId={setSearchId} clearable />);

    const input = screen.getByPlaceholderText('Search') as HTMLInputElement;;
    fireEvent.change(input, { target: { value: 'abc' } });

    expect(input.value).toBe('abc');
  });

  it('calls setSearchId on submit', () => {
    const setSearchId = jest.fn();
    render(<SearchBy setSearchId={setSearchId} clearable />);

    const input = screen.getByPlaceholderText('Search');
    fireEvent.change(input, { target: { value: '123' } });

    const form = screen.getByRole('search');
    fireEvent.submit(form);

    expect(setSearchId).toHaveBeenCalledWith('123');
  });

  it('shows and clears input via clear button', () => {
    const setSearchId = jest.fn();
    render(<SearchBy setSearchId={setSearchId} clearable />);

    const input = screen.getByPlaceholderText('Search') as HTMLInputElement;;
    fireEvent.change(input, { target: { value: 'test' } });

    const clearBtn = screen.getByRole('button', { name: /clear/i });
    fireEvent.click(clearBtn);

    expect(input.value).toBe('');
    expect(setSearchId).toHaveBeenCalledWith('');
  });

  it('renders the correct placeholder', () => {
    const setSearchId = jest.fn();
    render(<SearchBy setSearchId={setSearchId} />);
    expect(screen.getByPlaceholderText('Search')).toBeInTheDocument();
  });

  it('does not show clear button when clearable is false', () => {
    const setSearchId = jest.fn();
    render(<SearchBy setSearchId={setSearchId} clearable={false} />);
    expect(screen.queryByRole('button', { name: /clear/i })).toBeNull();
  });

  it('shows the search button', () => {
    const setSearchId = jest.fn();
    render(<SearchBy setSearchId={setSearchId} />);
    expect(screen.getByRole('button', { name: /search/i })).toBeInTheDocument();
  });

  it('handles multiple input changes and submits correctly', () => {
    const setSearchId = jest.fn();
    render(<SearchBy setSearchId={setSearchId} clearable />);
    
    const input = screen.getByPlaceholderText('Search') as HTMLInputElement;
    const form = screen.getByRole('search');
  
    fireEvent.change(input, { target: { value: 'first' } });
    fireEvent.submit(form);
    expect(setSearchId).toHaveBeenLastCalledWith('first');
  
    fireEvent.change(input, { target: { value: 'second' } });
    fireEvent.submit(form);
    expect(setSearchId).toHaveBeenLastCalledWith('second');
  });

  it('clears input and calls setSearchId with empty string on clear button click', () => {
    const setSearchId = jest.fn();
    render(<SearchBy setSearchId={setSearchId} clearable />);
    
    const input = screen.getByPlaceholderText('Search') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'something' } });
  
    const clearBtn = screen.getByRole('button', { name: /clear/i });
    fireEvent.click(clearBtn);
  
    expect(input.value).toBe('');
    expect(setSearchId).toHaveBeenCalledWith('');
  });

  it('calls setSearchId with empty string when submitting empty input', () => {
    const setSearchId = jest.fn();
    render(<SearchBy setSearchId={setSearchId} clearable />);
    
    const form = screen.getByRole('search');
    fireEvent.submit(form);
  
    expect(setSearchId).toHaveBeenCalledWith('');
  });
  
});