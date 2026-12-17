import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export const DataTableHead = ({ children }: Props) => {
  return <thead className="bg-surface-alt">{children}</thead>;
};
