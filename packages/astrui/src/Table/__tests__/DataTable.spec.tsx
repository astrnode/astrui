import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { DataTable } from "../components/DataTable.js";
import { useDataTable } from "../hooks/useDataTable.js";
import type { DataTableOptions } from "../types.js";

type TestData = {
  id: string;
  name: string;
  age: number;
};

const TestWrapper = ({ options }: { options: DataTableOptions<TestData> }) => {
  const table = useDataTable(options);
  return <DataTable table={table} />;
};

const createTestOptions = (
  overrides?: Partial<DataTableOptions<TestData>>,
): DataTableOptions<TestData> => ({
  columns: [
    { header: "Name", accessorKey: "name" },
    { header: "Age", accessorKey: "age" },
  ],
  data: [
    { id: "1", name: "Alice", age: 30 },
    { id: "2", name: "Bob", age: 25 },
  ],
  getRowId: (row) => row.id,
  ...overrides,
});

describe("DataTable", () => {
  describe("table structure", () => {
    it("renders table element", () => {
      render(<TestWrapper options={createTestOptions()} />);
      expect(screen.getByRole("table")).toBeInTheDocument();
    });

    it("renders thead element", () => {
      const { container } = render(
        <TestWrapper options={createTestOptions()} />,
      );
      expect(container.querySelector("thead")).toBeInTheDocument();
    });

    it("renders tbody element", () => {
      const { container } = render(
        <TestWrapper options={createTestOptions()} />,
      );
      expect(container.querySelector("tbody")).toBeInTheDocument();
    });
  });

  describe("header rendering", () => {
    it("renders header cells with column names", () => {
      render(<TestWrapper options={createTestOptions()} />);
      expect(
        screen.getByRole("columnheader", { name: "Name" }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("columnheader", { name: "Age" }),
      ).toBeInTheDocument();
    });

    it("renders header row", () => {
      const { container } = render(
        <TestWrapper options={createTestOptions()} />,
      );
      const headerRows = container.querySelectorAll("thead tr");
      expect(headerRows).toHaveLength(1);
    });
  });

  describe("row rendering", () => {
    it("renders data rows", () => {
      render(<TestWrapper options={createTestOptions()} />);
      const rows = screen.getAllByRole("row");
      // 1 header row + 2 data rows
      expect(rows).toHaveLength(3);
    });

    it("renders cell values", () => {
      render(<TestWrapper options={createTestOptions()} />);
      expect(screen.getByRole("cell", { name: "Alice" })).toBeInTheDocument();
      expect(screen.getByRole("cell", { name: "30" })).toBeInTheDocument();
      expect(screen.getByRole("cell", { name: "Bob" })).toBeInTheDocument();
      expect(screen.getByRole("cell", { name: "25" })).toBeInTheDocument();
    });

    it("renders custom Cell component", () => {
      render(
        <TestWrapper
          options={createTestOptions({
            columns: [
              {
                header: "Name",
                accessorKey: "name",
                Cell: ({ row }) => (
                  <strong data-testid="custom-cell">{row.original.name}</strong>
                ),
              },
            ],
          })}
        />,
      );
      expect(screen.getAllByTestId("custom-cell")).toHaveLength(2);
    });
  });

  describe("loading state", () => {
    it("shows loading spinner when isLoading=true", () => {
      const { container } = render(
        <TestWrapper
          options={createTestOptions({
            state: { isLoading: true },
          })}
        />,
      );
      const spinner = container.querySelector(".animate-spin");
      expect(spinner).toBeInTheDocument();
    });

    it("does not show loading spinner when isLoading=false", () => {
      const { container } = render(
        <TestWrapper
          options={createTestOptions({
            state: { isLoading: false },
          })}
        />,
      );
      const spinner = container.querySelector(".animate-spin");
      expect(spinner).not.toBeInTheDocument();
    });
  });

  describe("row actions", () => {
    it("renders action cell when enableRowActions=true", () => {
      render(
        <TestWrapper
          options={createTestOptions({
            enableRowActions: true,
            renderRowActionMenuItems: () => [],
          })}
        />,
      );
      // Should have an extra column for actions
      const headerCells = screen.getAllByRole("columnheader");
      expect(headerCells).toHaveLength(3); // Name, Age, Actions
    });

    it("renders action menu button when renderRowActionMenuItems provided", () => {
      render(
        <TestWrapper
          options={createTestOptions({
            enableRowActions: true,
            renderRowActionMenuItems: ({ closeMenu }) => [
              <button key="edit" onClick={closeMenu}>
                Edit
              </button>,
            ],
          })}
        />,
      );
      // Should have menu buttons for each row
      const buttons = screen.getAllByRole("button");
      expect(buttons.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe("empty data", () => {
    it("renders table with empty body when no data", () => {
      const { container } = render(
        <TestWrapper options={createTestOptions({ data: [] })} />,
      );
      const tbody = container.querySelector("tbody");
      expect(tbody).toBeInTheDocument();
      expect(tbody?.children).toHaveLength(0);
    });
  });
});

it("renders a blank placeholder for a leaf at a shallower header level", () => {
  type Entry = { name: string; amount: number; status: string };
  const data: Entry[] = [{ name: "Receipt", amount: 2, status: "Paid" }];
  const columns: ColumnDef<Entry>[] = [
    { accessorKey: "name", header: "Name" },
    { id: "details", header: "Details", columns: [
      { accessorKey: "amount", header: "Amount" },
      { accessorKey: "status", header: "Status" },
    ] },
  ];
  function Example() {
    const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });
    return <DataTable table={Object.assign(table, { astruiOptions: { data, columns: [] } })} />;
  }
  render(<Example />);
  expect(screen.getAllByRole("columnheader", { name: "Name" })).toHaveLength(1);
  expect(screen.getByRole("columnheader", { name: "Details" })).toBeInTheDocument();
  expect(screen.getByRole("cell", { name: "Receipt" })).toBeInTheDocument();
});
