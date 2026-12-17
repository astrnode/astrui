import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../internal/cn.js";

export type AppBarProps = ComponentPropsWithoutRef<"header"> & {
  brand?: ReactNode;
  actions?: ReactNode;
};

export function AppBar({
  brand,
  actions,
  children,
  className,
  ...props
}: AppBarProps) {
  return (
    <header
      {...props}
      className={cn(
        "flex min-h-12 w-full items-center gap-4 border-b border-surface-border bg-surface-default px-2 text-txt",
        className,
      )}
    >
      {brand && <div className="flex shrink-0 items-center gap-2">{brand}</div>}
      <div className="min-w-0 flex-1">{children}</div>
      {actions && (
        <div className="flex shrink-0 items-center gap-4">{actions}</div>
      )}
    </header>
  );
}
