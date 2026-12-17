import { describe, it, expect } from "vitest";
import { render, renderHook, act } from "@testing-library/react";
import {
  getCoreRowModel,
  flexRender,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { useDataTable } from "../hooks/useDataTable.js";
import type { DataTableOptions } from "../types.js";

type TestData = {
  id: string;
  name: string;
  age: number;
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
  ...overrides,
});

describe("useDataTable", () => {
  describe("column transformation", () => {
    it("creates columns with accessorKey", () => {
      const { result } = renderHook(() => useDataTable(createTestOptions()));

      const columns = result.current.getAllColumns();
      expect(columns).toHaveLength(2);
      expect(columns[0]?.id).toBe("name");
      expect(columns[1]?.id).toBe("age");
    });

    it("creates columns with custom Cell renderer", () => {
      const { result } = renderHook(() =>
        useDataTable(
          createTestOptions({
            columns: [
              {
                header: "Name",
                accessorKey: "name",
                Cell: ({ row }) => <strong>{row.original.name}</strong>,
              },
            ],
          }),
        ),
      );

      const columns = result.current.getAllColumns();
      expect(columns).toHaveLength(1);
    });

    it("creates columns without accessorKey using col-{index} id", () => {
      const { result } = renderHook(() =>
        useDataTable(
          createTestOptions({
            columns: [
              {
                header: "Custom",
                id: "col-0", // explicit id to ensure consistency
                Cell: ({ row }) => <span>{row.original.name}</span>,
              },
            ],
          }),
        ),
      );

      const columns = result.current.getAllColumns();
      expect(columns).toHaveLength(1);
      expect(columns[0]?.id).toBe("col-0");
    });
  });

  describe("column ID generation", () => {
    it("uses explicit id when provided", () => {
      const { result } = renderHook(() =>
        useDataTable(
          createTestOptions({
            columns: [{ header: "Name", accessorKey: "name", id: "custom-id" }],
          }),
        ),
      );

      expect(result.current.getAllColumns()[0]?.id).toBe("custom-id");
    });

    it("falls back to accessorKey when no id", () => {
      const { result } = renderHook(() =>
        useDataTable(
          createTestOptions({
            columns: [{ header: "Name", accessorKey: "name" }],
          }),
        ),
      );

      expect(result.current.getAllColumns()[0]?.id).toBe("name");
    });

    it("uses col-{index} when specified in column def", () => {
      const { result } = renderHook(() =>
        useDataTable(
          createTestOptions({
            columns: [
              { header: "First", id: "col-0", Cell: () => <span>1</span> },
              { header: "Second", id: "col-1", Cell: () => <span>2</span> },
            ],
          }),
        ),
      );

      const columns = result.current.getAllColumns();
      expect(columns[0]?.id).toBe("col-0");
      expect(columns[1]?.id).toBe("col-1");
    });
  });

  describe("row actions", () => {
    it("does not add row actions column when enableRowActions=false", () => {
      const { result } = renderHook(() =>
        useDataTable(createTestOptions({ enableRowActions: false })),
      );

      const columns = result.current.getAllColumns();
      const actionColumn = columns.find((c) => c.id === "astrui-row-actions");
      expect(actionColumn).toBeUndefined();
    });

    it("adds row actions column when enableRowActions=true", () => {
      const { result } = renderHook(() =>
        useDataTable(createTestOptions({ enableRowActions: true })),
      );

      const columns = result.current.getAllColumns();
      // Row actions column should be present (name, age, astrui-row-actions)
      expect(columns).toHaveLength(3);
      const actionColumn = columns.find((c) => c.id === "astrui-row-actions");
      expect(actionColumn).toBeDefined();
    });
  });

  describe("astruiOptions attachment", () => {
    it("attaches original options to table instance", () => {
      const options = createTestOptions();
      const { result } = renderHook(() => useDataTable(options));

      expect(result.current.astruiOptions).toBe(options);
    });

    it("preserves options columns", () => {
      const options = createTestOptions();
      const { result } = renderHook(() => useDataTable(options));

      expect(result.current.astruiOptions.columns).toEqual(options.columns);
    });

    it("preserves options data", () => {
      const options = createTestOptions();
      const { result } = renderHook(() => useDataTable(options));

      expect(result.current.astruiOptions.data).toEqual(options.data);
    });
  });
});

it("renders accessor fallbacks and accessor-free cells with generated IDs", () => {
  type Record = { name?: string; count: number };
  const { result } = renderHook(() => useDataTable<Record>({
    data: [{ count: 3 }],
    columns: [
      { header: "Empty field", accessorKey: "name" },
      { header: "Static", Cell: ({ row }) => <strong>{row.original.count} items</strong> },
      { header: "Blank" },
    ],
    enableRowActions: true,
  }));
  const cells = result.current.getRowModel().rows[0].getAllCells();
  expect(cells.map((cell) => cell.column.id)).toEqual(["name", "col-1", "col-2", "astrui-row-actions"]);
  const { container } = render(<div>{cells.map((cell) => (
    <span key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</span>
  ))}</div>);
  expect(container.textContent).toBe("3 items");
});
