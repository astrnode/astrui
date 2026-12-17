import type { ReactNode } from "react";
import { cn } from "../../internal/cn.js";

type Props = {
  children: ReactNode;
  isActionsCell?: boolean;
};

export const DataTableBodyCell = ({ children, isActionsCell }: Props) => {
  return (
    <td
      className={cn("px-4 py-3 text-sm", isActionsCell && "w-12 text-center")}
    >
      {children}
    </td>
  );
};
