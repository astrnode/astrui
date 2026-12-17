import type { ComponentPropsWithoutRef } from "react";
import { cn } from "../internal/cn.js";

export type BetaChipProps = ComponentPropsWithoutRef<"span">;

export function BetaChip({
  children = "BETA",
  className,
  ...props
}: BetaChipProps) {
  return (
    <span
      {...props}
      className={cn(
        "shrink-0 rounded bg-surface-active px-1.5 py-0.5 text-[10px] font-semibold leading-none tracking-wide text-text-secondary",
        className,
      )}
    >
      {children}
    </span>
  );
}
