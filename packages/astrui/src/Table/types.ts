import type { Row, RowData, Table } from "@tanstack/react-table";
import type { ReactNode } from "react";

export type DataTableColumnDef<TData extends RowData> = {
  header: string;
  accessorKey?: keyof TData & string;
  id?: string;
  Cell?: (props: { row: DataTableRow<TData> }) => ReactNode;
};

export type DataTableRow<TData extends RowData> = Row<TData>;

export type DataTableInstance<TData extends RowData> = Table<TData> & {
  astruiOptions: DataTableOptions<TData>;
};

export type DataTableRowActionMenuProps<TData extends RowData> = {
  row: DataTableRow<TData>;
  closeMenu: () => void;
};

export type DataTableOptions<TData extends RowData> = {
  columns: DataTableColumnDef<TData>[];
  data: TData[];
  enableRowSelection?: boolean;
  enableColumnOrdering?: boolean;
  enableGlobalFilter?: boolean;
  enableRowActions?: boolean;
  state?: {
    isLoading?: boolean;
  };
  renderRowActionMenuItems?: (
    props: DataTableRowActionMenuProps<TData>,
  ) => ReactNode[];
  getRowId?: (row: TData) => string;
};
