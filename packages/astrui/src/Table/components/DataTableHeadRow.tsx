import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export const DataTableHeadRow = ({ children }: Props) => {
  return <tr>{children}</tr>;
};
