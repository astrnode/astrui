import type { ReactNode } from "react";
import { cn } from "../internal/cn.js";
import { Spinner } from "../Spinner/index.js";

export type LoadingOverlayProps = {
  loading: boolean;
  label?: ReactNode;
  brand?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export function LoadingOverlay({
  loading,
  brand,
  children,
  label = "Loading…",
  className,
}: LoadingOverlayProps) {
  return (
    <>
      <div aria-busy={loading} inert={loading || undefined}>
        {children}
      </div>
      {loading && (
        <div
          role="status"
          className={cn(
            "fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-surface-default text-txt",
            className,
          )}
        >
          {brand}
          <Spinner color="accent" />
          <span>{label}</span>
        </div>
      )}
    </>
  );
}
