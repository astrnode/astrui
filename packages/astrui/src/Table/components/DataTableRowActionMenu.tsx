import { useState, useRef, type ReactNode } from "react";
import type { Row, RowData } from "@tanstack/react-table";
import { Menu } from "../../Menu/index.js";
import { cn } from "../../internal/cn.js";

type Props<TData extends RowData> = {
  row: Row<TData>;
  renderRowActionMenuItems?: (props: {
    row: Row<TData>;
    closeMenu: () => void;
  }) => ReactNode[];
};

export const DataTableRowActionMenu = <TData extends RowData>({
  row,
  renderRowActionMenuItems,
}: Props<TData>) => {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  if (!renderRowActionMenuItems) return null;

  const closeMenu = () => setOpen(false);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label="Row actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={cn(
          "rounded p-1 hover:bg-surface-active",
          "text-txt-muted hover:text-txt",
        )}
      >
        <span aria-hidden="true" className="text-lg leading-none">⋮</span>
      </button>
      <Menu
        anchorEl={buttonRef.current}
        open={open}
        onClose={closeMenu}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {renderRowActionMenuItems({ row, closeMenu })}
      </Menu>
    </>
  );
};
