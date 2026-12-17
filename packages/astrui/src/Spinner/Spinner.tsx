import type { ComponentPropsWithRef } from "react";
import { cn } from "../internal/cn.js";

const sizes = {
  xs: "0.75rem",
  sm: "1rem",
  md: "1.5rem",
  lg: "2.5rem",
} as const;

type SpinnerSize = keyof typeof sizes | number | (string & {});

export type SpinnerProps = Omit<
  ComponentPropsWithRef<"span">,
  "children" | "color" | "dangerouslySetInnerHTML"
> & {
  label?: string;
  size?: SpinnerSize;
  color?: string;
  trackColor?: string;
};

export function Spinner({
  label,
  size = "sm",
  color = "currentColor",
  trackColor = "transparent",
  className,
  style,
  ...props
}: SpinnerProps) {
  const dimension = typeof size === "string" && Object.hasOwn(sizes, size)
    ? sizes[size as keyof typeof sizes]
    : size;
  const accessibleLabel = label ?? props["aria-label"];
  const named = Boolean(accessibleLabel || props["aria-labelledby"]);

  return (
    <span
      aria-hidden={!named && !props.role ? true : undefined}
      aria-label={accessibleLabel}
      role={named ? "status" : undefined}
      {...props}
      className={cn(
        "inline-block shrink-0 animate-spin rounded-full border-solid motion-reduce:animate-none",
        className,
      )}
      style={{
        width: dimension,
        height: dimension,
        borderWidth: size === "lg" ? 4 : 2,
        borderColor: color === "accent" ? "var(--color-accent)" : color,
        borderInlineStartColor: trackColor === "accent" ? "var(--color-accent)" : trackColor,
        ...style,
      }}
    />
  );
}
