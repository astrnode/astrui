import type { ComponentPropsWithoutRef } from "react";
import { cn } from "../internal/cn.js";

export type PanelProps = ComponentPropsWithoutRef<"section">;

export function Panel({ className, ...props }: PanelProps) {
  return (
    <section
      {...props}
      className={cn("min-w-0 rounded-md border border-surface-border bg-surface-default text-txt", className)}
    />
  );
}
