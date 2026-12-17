import type { ComponentPropsWithoutRef } from "react";
import { cn } from "../internal/cn.js";

export type StatusBadgeProps = ComponentPropsWithoutRef<"span"> & {
  dotColor?: string;
};

export function StatusBadge({
  dotColor = "currentColor",
  children,
  className,
  ...props
}: StatusBadgeProps) {
  return (
    <span
      {...props}
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded bg-surface-alt px-2 py-0.5 text-xs text-txt",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: dotColor }}
      />
      {children}
    </span>
  );
}
