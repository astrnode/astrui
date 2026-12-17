import type { ReactNode } from "react";
import { Button } from "../Button/index.js";
import { cn } from "../internal/cn.js";

export type ErrorFallbackProps = {
  title?: ReactNode;
  children?: ReactNode;
  onRetry?: () => void;
  retryLabel?: ReactNode;
  className?: string;
};

export function ErrorFallback({
  title = "Something went wrong",
  children,
  onRetry,
  retryLabel = "Try again",
  className,
}: ErrorFallbackProps) {
  return (
    <div
      className={cn(
        "flex min-h-40 flex-col items-center justify-center gap-3 p-4 text-center",
        className,
      )}
      role="alert"
    >
      <h2 className="text-lg font-semibold text-red-700 dark:text-red-300">
        {title}
      </h2>
      {children}
      {onRetry && <Button onClick={onRetry}>{retryLabel}</Button>}
    </div>
  );
}
