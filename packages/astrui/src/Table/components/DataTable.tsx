import { flexRender, type RowData } from "@tanstack/react-table";
import type { DataTableInstance } from "../types.js";
import { DataTableContainer } from "./DataTableContainer.js";
import { DataTableHead } from "./DataTableHead.js";
import { DataTableHeadRow } from "./DataTableHeadRow.js";
import { DataTableHeadCell } from "./DataTableHeadCell.js";
import { DataTableBody } from "./DataTableBody.js";
import { DataTableBodyRow } from "./DataTableBodyRow.js";
import { DataTableBodyCell } from "./DataTableBodyCell.js";
import { DataTableRowActionMenu } from "./DataTableRowActionMenu.js";

type Props<TData extends RowData> = {
  table: DataTableInstance<TData>;
};

export const DataTable = <TData extends RowData>({ table }: Props<TData>) => {
  const { astruiOptions } = table;
  const isLoading = astruiOptions.state?.isLoading;

  return (
    <DataTableContainer isLoading={isLoading}>
      <DataTableHead>
        {table.getHeaderGroups().map((headerGroup) => (
          <DataTableHeadRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <DataTableHeadCell key={header.id} header={header}>
                {header.isPlaceholder
                  ? null
                  : flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
              </DataTableHeadCell>
            ))}
          </DataTableHeadRow>
        ))}
      </DataTableHead>
      <DataTableBody>
        {table.getRowModel().rows.map((row) => (
          <DataTableBodyRow key={row.id}>
            {row.getVisibleCells().map((cell) => {
              const isActionsCell = cell.column.id === "astrui-row-actions";
              return (
                <DataTableBodyCell key={cell.id} isActionsCell={isActionsCell}>
                  {isActionsCell ? (
                    <DataTableRowActionMenu
                      row={row}
                      renderRowActionMenuItems={
                        astruiOptions.renderRowActionMenuItems
                      }
                    />
                  ) : (
                    flexRender(cell.column.columnDef.cell, cell.getContext())
                  )}
                </DataTableBodyCell>
              );
            })}
          </DataTableBodyRow>
        ))}
      </DataTableBody>
    </DataTableContainer>
  );
};
