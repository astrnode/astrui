import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type RowData,
} from "@tanstack/react-table";
import { useMemo } from "react";
import type { DataTableInstance, DataTableOptions } from "../types.js";

export function useDataTable<TData extends RowData>(
  options: DataTableOptions<TData>,
): DataTableInstance<TData> {
  const {
    columns: columns,
    data,
    enableRowActions = false,
    getRowId,
  } = options;

  const tanstackColumns = useMemo<ColumnDef<TData, unknown>[]>(() => {
    const cols: ColumnDef<TData, unknown>[] = columns.map((col, index) => {
      const colId = col.id ?? col.accessorKey ?? `col-${index}`;

      if (col.accessorKey) {
        return {
          id: colId,
          accessorKey: col.accessorKey,
          header: col.header,
          cell: col.Cell
            ? (info) => col.Cell!({ row: info.row })
            : (info) => String(info.getValue() ?? ""),
        };
      }

      return {
        id: colId,
        header: col.header,
        cell: col.Cell ? (info) => col.Cell!({ row: info.row }) : () => "",
      };
    });

    if (enableRowActions) {
      cols.push({
        id: "astrui-row-actions",
        header: "",
        cell: () => null,
      });
    }

    return cols;
  }, [columns, enableRowActions]);

  const table = useReactTable({
    data,
    columns: tanstackColumns,
    getCoreRowModel: getCoreRowModel(),
    getRowId,
    initialState: {
      columnPinning: { left: [], right: [] },
    },
    state: {
      columnPinning: { left: [], right: [] },
    },
  });

  return Object.assign(table, {
    astruiOptions: options,
  }) as DataTableInstance<TData>;
}
