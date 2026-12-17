import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../internal/cn.js";

export type SwitchProps = Omit<ComponentPropsWithRef<"input">, "role" | "type" | "children"> & {
  label?: ReactNode;
  labelClassName?: string;
};

export function Switch({ label, className, labelClassName, ...props }: SwitchProps) {
  return (
    <label
      className={cn(
        "inline-flex items-center gap-2",
        props.disabled && "cursor-not-allowed",
        labelClassName,
      )}
    >
      <span className="relative inline-flex h-6 w-11 shrink-0">
        <input
          {...props}
          className={cn(
            "peer absolute inset-0 z-10 h-full w-full cursor-pointer appearance-none opacity-0 disabled:cursor-not-allowed",
            className,
          )}
          role="switch"
          type="checkbox"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none relative h-full w-full rounded-full border border-surface-border bg-surface-alt transition-colors after:absolute after:left-0.5 after:top-1/2 after:h-5 after:w-5 after:-translate-y-1/2 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:content-[''] peer-checked:border-accent peer-checked:bg-accent peer-checked:after:translate-x-[18px] peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface-default peer-disabled:opacity-50"
        />
      </span>
      {label}
    </label>
  );
}
