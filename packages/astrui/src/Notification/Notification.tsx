import type { ReactNode } from "react";
import { Button } from "../Button/index.js";
import { withoutClickPropagation } from "../internal/withoutClickPropagation.js";
import { cn } from "../internal/cn.js";

export type NotificationProps = {
  title: ReactNode;
  children?: ReactNode;
  actionLabel?: ReactNode;
  onAction?: () => void;
  onDismiss?: () => void;
  className?: string;
  urgent?: boolean;
};

export function Notification({
  title,
  children,
  actionLabel,
  onAction,
  onDismiss,
  className,
  urgent,
}: NotificationProps) {
  return (
    <div
      className={cn(
        "flex w-full max-w-md items-center gap-3 rounded border border-surface-border bg-surface-default px-4 py-3 text-sm text-txt shadow-lg",
        className,
      )}
    >
      <div role={urgent ? "alert" : "status"} className="min-w-0 flex-1">
        <div className="font-medium">{title}</div>
        {children && <div className="text-txt-muted">{children}</div>}
      </div>
      {onAction && <Button onClick={onAction}>{actionLabel}</Button>}
      {onDismiss && (
        <Button
          size="icon-xs"
          variant="text"
          aria-label="Dismiss notification"
          onClick={withoutClickPropagation(onDismiss)}
        >
          <span aria-hidden="true" className="text-lg leading-none">×</span>
        </Button>
      )}
    </div>
  );
}
