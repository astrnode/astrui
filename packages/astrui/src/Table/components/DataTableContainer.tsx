import type { ReactNode } from "react";
import { Spinner } from "../../Spinner/index.js";

type Props = {
  children: ReactNode;
  isLoading?: boolean;
};

export const DataTableContainer = ({ children, isLoading }: Props) => {
  return (
    <div className="astrui-scrollbar relative w-full overflow-auto rounded border border-surface-border">
      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface-default/60">
          <Spinner size="md" trackColor="var(--color-surface-border)" label="Loading rows" />
        </div>
      )}
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  );
};
