import type { ComponentPropsWithRef } from "react";
import { cn } from "../internal/cn.js";

export type DividerProps = ComponentPropsWithRef<"div"> & {
  orientation?: "horizontal" | "vertical";
};

export function Divider({
  orientation = "horizontal",
  className,
  ...props
}: DividerProps) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      {...props}
      className={cn(
        "shrink-0 bg-surface-border",
        orientation === "vertical" ? "w-px self-stretch" : "h-px w-full",
        className,
      )}
    />
  );
}
