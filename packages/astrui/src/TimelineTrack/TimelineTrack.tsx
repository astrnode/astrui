import type { ComponentPropsWithoutRef } from "react";
import { Button } from "../Button/index.js";
import { cn } from "../internal/cn.js";

export type TimelineSegment = {
  id: string | number;
  start: number;
  end: number;
  label: string;
  description?: string;
  active?: boolean;
};

export type TimelineTrackProps = Omit<ComponentPropsWithoutRef<"div">, "children"> & {
  start: number;
  end: number;
  segments: readonly TimelineSegment[];
  onSegmentClick?: (segment: TimelineSegment) => void;
};

export function TimelineTrack({
  start,
  end,
  segments,
  onSegmentClick,
  className,
  ...props
}: TimelineTrackProps) {
  const duration = end - start;
  return (
    <div
      {...props}
      className={cn("relative h-8 min-w-0 rounded bg-surface-alt [background-image:repeating-linear-gradient(90deg,transparent_0%,transparent_calc(10%_-_1px),var(--color-surface-border)_calc(10%_-_1px),var(--color-surface-border)_10%)]", className)}
    >
      {duration > 0 && segments.map((segment) => {
        const left = Math.max(start, segment.start);
        const right = Math.min(end, segment.end);
        if (right <= left) return null;
        return (
          <Button
            key={segment.id}
            size="xs"
            color={segment.active ? "accent" : "muted"}
            aria-label={segment.description ?? segment.label}
            title={segment.description ?? segment.label}
            aria-pressed={Boolean(segment.active)}
            className="absolute inset-y-1 min-w-0 overflow-hidden px-1"
            style={{ left: `${(left - start) * 100 / duration}%`, width: `${(right - left) * 100 / duration}%` }}
            onClick={() => onSegmentClick?.(segment)}
          >
            <span className="truncate">{segment.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
