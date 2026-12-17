import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export const DataTableBodyRow = ({ children }: Props) => {
  return (
    <tr className="border-b border-surface-border last:border-b-0 hover:bg-surface-active/50">
      {children}
    </tr>
  );
};
