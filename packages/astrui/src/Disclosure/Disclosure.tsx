import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../internal/cn.js";

export type DisclosureProps = ComponentPropsWithoutRef<"details"> & {
  label: ReactNode;
};

export function Disclosure({ label, children, className, ...props }: DisclosureProps) {
  return (
    <details {...props} className={cn("rounded border border-surface-border bg-surface-default text-sm text-txt", className)}>
      <summary className="cursor-pointer rounded px-3 py-2 font-medium hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-accent">
        {label}
      </summary>
      <div className="border-t border-surface-border p-3">{children}</div>
    </details>
  );
}
