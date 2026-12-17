import type { ReactNode } from "react";

export type UsageMeterProps = {
  label: string;
  value: number;
  max: number;
  formatValue?: (value: number) => ReactNode;
};

export function UsageMeter({
  label,
  value,
  max,
  formatValue = String,
}: UsageMeterProps) {
  if (!Number.isFinite(max) || max <= 0 || !Number.isFinite(value)) return null;
  const current = Math.min(max, Math.max(value, 0));

  return (
    <div>
      <div className="mb-1 flex justify-between gap-2 text-xs text-text-secondary">
        <span>{label}</span>
        <span>
          {formatValue(value)} of {formatValue(max)}
        </span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={current}
        className="h-2 overflow-hidden rounded-full bg-surface-alt"
      >
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${(current / max) * 100}%` }}
        />
      </div>
    </div>
  );
}
