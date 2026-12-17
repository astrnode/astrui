import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export const DataTableBody = ({ children }: Props) => {
  return <tbody>{children}</tbody>;
};
