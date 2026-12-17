import { forwardRef, useState, type HTMLAttributes } from "react";
import { cn } from "../internal/cn.js";
import { MenuItemContext } from "./MenuItemContext.js";

export type MenuItemRowProps = HTMLAttributes<HTMLDivElement> & {
  selected?: boolean;
  disabled?: boolean;
  compact?: boolean;
};

/** A selectable row that can contain separate buttons and an inline input. */
export const MenuItemRow = forwardRef<HTMLDivElement, MenuItemRowProps>(
  function MenuItemRow(
    { selected, disabled, compact, children, onClick, onKeyDown, ...props },
    ref,
  ) {
    const [isHovered, setHovered] = useState(false);
    return (
      <MenuItemContext.Provider value={{ isHovered, setHovered }}>
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          {...props}
          ref={ref}
          aria-disabled={disabled || undefined}
          onMouseEnter={(event) => {
            setHovered(true);
            props.onMouseEnter?.(event);
          }}
          onMouseLeave={(event) => {
            setHovered(false);
            props.onMouseLeave?.(event);
          }}
          onClick={disabled ? undefined : onClick}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (
              !disabled &&
              !event.defaultPrevented &&
              event.target === event.currentTarget &&
              (event.key === "Enter" || event.key === " ")
            ) {
              event.preventDefault();
              event.currentTarget.click();
            }
          }}
          className={cn(
            "relative flex w-full flex-row items-center gap-1 rounded bg-transparent text-left text hover:bg-surface-active",
            disabled ? "cursor-default opacity-50" : "cursor-pointer",
            compact ? "p-1" : "px-2 py-3",
            selected &&
              !disabled &&
              "bg-surface-active text-surface-text hover:bg-surface-active",
            props.className,
          )}
        >
          {children}
        </div>
      </MenuItemContext.Provider>
    );
  },
);
