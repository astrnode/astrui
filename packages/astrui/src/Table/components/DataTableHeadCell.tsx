import type { ReactNode } from "react";
import { cn } from "../../internal/cn.js";
import type { Header, RowData } from "@tanstack/react-table";

type Props<TData extends RowData> = {
  header: Header<TData, unknown>;
  children: ReactNode;
};

export const DataTableHeadCell = <TData extends RowData>({
  header,
  children,
}: Props<TData>) => {
  const isActionsColumn = header.id === "astrui-row-actions";

  return (
    <th
      className={cn(
        "px-4 py-3 text-left text-sm font-medium text-txt",
        isActionsColumn && "w-12",
      )}
    >
      {children}
    </th>
  );
};
