import { forwardRef, type ReactNode } from "react";
import { Button, type ButtonProps } from "../Button/index.js";
import { Tooltip } from "../Tooltip/index.js";
import { cn } from "../internal/cn.js";
import { withoutClickPropagation } from "../internal/withoutClickPropagation.js";

export type TimelinePointProps = ButtonProps & {
  marker: ReactNode;
  label: string;
  showDragHandle?: boolean;
};

export const TimelinePoint = forwardRef<HTMLButtonElement, TimelinePointProps>(
  function TimelinePoint(
    { marker, label, showDragHandle = false, className, onClick, ...props },
    ref,
  ) {
    return (
      <Button
        size="icon"
        variant="text"
        {...props}
        ref={ref}
        aria-label={label}
        onClick={withoutClickPropagation(onClick)}
        className={cn(
          "group/timeline-point bg-surface-default text-surface-text hover:bg-accent/20",
          className,
        )}
      >
        <span
          aria-hidden="true"
          className={
            showDragHandle
              ? "group-hover/timeline-point:hidden group-focus-visible/timeline-point:hidden"
              : undefined
          }
        >
          {marker}
        </span>
        {showDragHandle && (
          <span
            aria-hidden="true"
            className="hidden group-hover/timeline-point:flex group-focus-visible/timeline-point:flex"
          >
            <span aria-hidden="true" className="text-lg leading-none">⋮⋮</span>
          </span>
        )}
      </Button>
    );
  },
);

export type TimelineConnectorProps = {
  onInsert?: () => void;
  insertLabel?: string;
  disabled?: boolean;
  className?: string;
};

export function TimelineConnector({
  onInsert,
  insertLabel = "Add timeline item",
  disabled,
  className,
}: TimelineConnectorProps) {
  return (
    <div
      className={cn(
        "group relative flex min-h-9 w-8 items-center justify-center",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 w-0.5 bg-border-primary"
      />
      {onInsert && (
        <Tooltip title={insertLabel} inline>
          <Button
            size="icon-xs"
            variant="text"
            aria-label={insertLabel}
            disabled={disabled}
            onClick={withoutClickPropagation(onInsert)}
            className="relative bg-surface-default text-accent opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          >
            <span aria-hidden="true" className="text-lg leading-none">+</span>
          </Button>
        </Tooltip>
      )}
    </div>
  );
}
