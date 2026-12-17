import { useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Button } from "../Button/index.js";
import { withoutClickPropagation } from "../internal/withoutClickPropagation.js";
import { Popover, type PopoverProps } from "../Popover/index.js";
import { cn } from "../internal/cn.js";

export type HintRingProps = ComponentPropsWithoutRef<"span"> & {
  active: boolean;
};

export function HintRing({
  active,
  children,
  className,
  ...props
}: HintRingProps) {
  return (
    <span {...props} className={cn("relative inline-flex rounded", className)}>
      {children}
      {active && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-[inherit] border-2 border-accent motion-safe:animate-pulse"
        />
      )}
    </span>
  );
}

export type HintPopoverProps = Pick<
  PopoverProps,
  "anchorEl" | "open" | "placement"
> & {
  title: ReactNode;
  children?: ReactNode;
  media?: ReactNode;
  progress?: ReactNode;
  onDismiss: () => void;
  onAdvance?: () => void;
  advanceLabel?: ReactNode;
};

export function HintPopover({
  title,
  children,
  media,
  progress,
  onDismiss,
  onAdvance,
  advanceLabel = "Next",
  ...props
}: HintPopoverProps) {
  const id = useId();
  return (
    <Popover
      {...props}
      onClose={onDismiss}
      aria-labelledby={id}
      className="w-72 max-w-[calc(100vw-1rem)] overflow-hidden rounded-lg border border-surface-border p-0 shadow-lg"
    >
      {media}
      <div className="p-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id={id} className="text-sm font-medium">
            {title}
          </h2>
          <Button
            size="icon-xs"
            variant="text"
            aria-label="Dismiss hint"
            onClick={withoutClickPropagation(onDismiss)}
          >
            <span aria-hidden="true" className="text-lg leading-none">×</span>
          </Button>
        </div>
        {children && (
          <div className="mt-1 text-xs text-txt-muted">{children}</div>
        )}
        {(progress || onAdvance) && (
          <div className="mt-3 flex items-center gap-2 text-xs text-txt-muted">
            {progress}
            {onAdvance && (
              <Button className="ms-auto" onClick={onAdvance}>
                {advanceLabel}
              </Button>
            )}
          </div>
        )}
      </div>
    </Popover>
  );
}
