import Filter from '../../Components/SearchBar/Filter';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { SnackbarProvider } from "notistack";
import { enqueueSnackbar } from 'notistack';
import userEvent from '@testing-library/user-event';
// mock notistack's enqueueSnackbar so we can check for errors
const mockEnqueueSnackbar = jest.fn();
jest.mock("notistack", () => ({
  enqueueSnackbar: jest.fn(),
  SnackbarProvider: ({ children }) => <>{children}</>,
}));

const subMenusMock = [
  ["All", "Type A", "Type B"],
  ["All", "PDF", "DOC"],
  [],
];

function renderFilter(props = {}) {
  const defaultProps = {
    setfileSize: jest.fn(),
    setDataType: jest.fn(),
    setFileType: jest.fn(),
    subMenus: subMenusMock,
  };

  return render(
    <SnackbarProvider>
      <Filter {...defaultProps} {...props} />
    </SnackbarProvider>
  );
}

describe("Filter component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders Filter button", () => {
    renderFilter();
    expect(screen.getByRole("button", { name: /filter/i })).toBeInTheDocument();
  });

  it("opens main menu on Filter button click", () => {
    renderFilter({ subMenus: subMenusMock });
    fireEvent.click(screen.getByRole("button", { name: /filter/i }));
    expect(screen.getByText("Data Type")).toBeInTheDocument();
    expect(screen.getByText("File Type")).toBeInTheDocument();
    expect(screen.getByText("File Size")).toBeInTheDocument();
  });

  it("opens submenu on AddCircleOutlineIcon button click", () => {
    renderFilter({ subMenus: subMenusMock });

    fireEvent.click(screen.getByRole("button", { name: /filter/i }));
    fireEvent.click(screen.getByLabelText("expand data type"));


    expect(screen.getByPlaceholderText(/search/i)).toBeInTheDocument();
    expect(screen.getByText("All")).toBeInTheDocument();
    expect(screen.getByText("Type A")).toBeInTheDocument();
  });


  it("filters submenu items by search text and clears search", () => {
    renderFilter({ subMenus: subMenusMock });

    fireEvent.click(screen.getByRole("button", { name: /filter/i }));
    fireEvent.click(screen.getByLabelText("expand data type"));

    const input = screen.getByPlaceholderText(/search/i);

    fireEvent.change(input, { target: { value: "A" } });
    expect(screen.getByText("Type A")).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "B" } });
    expect(screen.getByText("Type B")).toBeInTheDocument();
  });



  it('shows error when applying invalid file size', async () => {
    renderFilter();
    const filterButton = screen.getByRole('button', { name: /filter/i });
    fireEvent.click(filterButton);

    const expandButtons = screen.getAllByLabelText(/expand/i);
    fireEvent.click(expandButtons[2]);

    const applyButton = await screen.findByRole('button', { name: /apply/i, hidden: true });
    fireEvent.click(applyButton);
    await waitFor(() => {
      expect(enqueueSnackbar).toHaveBeenCalledWith(
        "Please provide a valid size.",
        expect.objectContaining({ variant: "error" })
      );
    });
  });



  // ...

  it("applies valid file size filter", async () => {
    const mockSetfileSize = jest.fn();
    render(
      <SnackbarProvider>
        <Filter
          setfileSize={mockSetfileSize}
          setDataType={jest.fn()}
          setFileType={jest.fn()}
          subMenus={subMenusMock}
        />
      </SnackbarProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /filter/i }));

    const expandButtons = screen.getAllByLabelText(/expand/i);
    fireEvent.click(expandButtons[2]);


    const minInput = await screen.findByTestId('min-input');
    const maxInput = await screen.findByTestId('max-input');

    if (!minInput || !maxInput) throw new Error('Input elements not found');

    await userEvent.clear(minInput);
    await userEvent.type(minInput, '1');

    await userEvent.clear(maxInput);
    await userEvent.type(maxInput, '5');

    const applyButton = await screen.findByRole('button', { name: /apply/i });
    await userEvent.click(applyButton);

    await waitFor(() => {
      expect(mockSetfileSize).toHaveBeenCalledWith([1024, 5120]);
    });
    expect(enqueueSnackbar).not.toHaveBeenCalled();

  });

  it('shows error when min file size is greater than max', async () => {
    renderFilter();
    const filterButton = screen.getByRole('button', { name: /filter/i });
    fireEvent.click(filterButton);

    const expandButtons = screen.getAllByLabelText(/expand/i);
    fireEvent.click(expandButtons[2]);

    const minInput = await screen.findByTestId('min-input');
    const maxInput = await screen.findByTestId('max-input');

    await userEvent.clear(minInput);
    await userEvent.type(minInput, '10');

    await userEvent.clear(maxInput);
    await userEvent.type(maxInput, '5');

    // const applyButton = await screen.findByRole('button', { name: /apply/i, hidden: true });
    const applyButton = await screen.findByRole('button', { name: /apply/i });
    await userEvent.click(applyButton);

    await waitFor(() => {
      expect(enqueueSnackbar).toHaveBeenCalledWith(
        "Please provide a valid size.",
        expect.objectContaining({ variant: "error" })
      );
    });
  });

  it("clears all filters", async () => {
    renderFilter({ subMenus: subMenusMock });

    const filterButton = screen.getByRole('button', { name: /filter/i });
    fireEvent.click(filterButton);

    const addButtons = screen.getAllByRole("button", { hidden: true });
    fireEvent.click(addButtons[0]);

    const checkboxes = await screen.findAllByRole("checkbox");
    expect(checkboxes.length).toBeGreaterThan(0);

    fireEvent.click(checkboxes[0]);
    expect(checkboxes[0]).toBeChecked();

    const clearAll = screen.getByText(/clear all filters/i);
    fireEvent.click(clearAll);

    expect(checkboxes[0]).not.toBeChecked();
  });
  it("toggles Data Type checkbox on menu", () => {
    const setDataType = jest.fn();
    renderFilter({ setDataType });

    fireEvent.click(screen.getByRole("button", { name: /filter/i }));

    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes.length).toBeGreaterThan(0);

    const dataTypeCheckbox = checkboxes[0];
    expect(dataTypeCheckbox).toBeInTheDocument();

    fireEvent.click(dataTypeCheckbox);

    expect(setDataType).toHaveBeenCalled();
  });

  it("toggles Data Type checkbox on menu", async () => {
    const setDataType = jest.fn();
    renderFilter({ setDataType });

    await userEvent.click(screen.getByRole("button", { name: /filter/i }));

    const dataTypeCheckbox = screen.getAllByRole("checkbox")[0];
    expect(dataTypeCheckbox).toBeInTheDocument();

    await userEvent.click(dataTypeCheckbox);

    expect(setDataType).toHaveBeenCalled();
  });
});