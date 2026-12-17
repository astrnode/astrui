import { type ButtonHTMLAttributes, useState, forwardRef } from "react";
import { cn } from "../internal/cn.js";
import { MenuItemContext } from "./MenuItemContext.js";

export type MenuItemProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "color"
> & {
  selected?: boolean;
  disabled?: boolean;
  compact?: boolean;
  noPadding?: boolean;
  color?: "primary" | "danger";
};

export const MenuItem = forwardRef<HTMLButtonElement, MenuItemProps>(
  (props, ref) => {
    const {
      selected,
      disabled,
      compact,
      noPadding,
      children,
      color,
      type = "button",
      ...buttonProps
    } = props;
    const [isHovered, setHovered] = useState(false);

    return (
      <MenuItemContext.Provider value={{ isHovered, setHovered }}>
        <button
          {...buttonProps}
          type={type}
          ref={ref}
          onMouseEnter={(event) => {
            setHovered(true);
            props.onMouseEnter?.(event);
          }}
          onMouseLeave={(event) => {
            setHovered(false);
            props.onMouseLeave?.(event);
          }}
          onClick={disabled ? undefined : props.onClick}
          disabled={disabled}
          className={cn(
            "relative flex w-full flex-row items-center gap-1 rounded bg-transparent text-left hover:bg-surface-active disabled:opacity-50",
            props.disabled ? "cursor-default" : "cursor-pointer",
            noPadding ? "" : compact ? "p-1" : "px-2 py-3",
            selected &&
              !disabled &&
              "bg-surface-active text-surface-text hover:bg-surface-active",
            color === "danger" ? "hover:text-red-500" : "",
            props.className,
          )}
        >
          {children}
        </button>
      </MenuItemContext.Provider>
    );
  },
);

MenuItem.displayName = "MenuItem";
