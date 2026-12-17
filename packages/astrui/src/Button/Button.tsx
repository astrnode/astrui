import type { ComponentPropsWithRef } from "react";
import { cn } from "../internal/cn.js";

export type ButtonSize = keyof typeof sizes;

export type ButtonProps = Omit<ComponentPropsWithRef<"button">, "color"> & {
  variant?: "outlined" | "text";
  color?: "primary" | "error" | "muted" | "accent";
  size?: ButtonSize;
  bgColor?: string;
};

const sizes = {
  xs: "min-h-6 gap-1 px-2 py-0.5 text-xs [--astrui-button-icon-size:0.75rem] has-data-[icon=inline-start]:ps-1.5 has-data-[icon=inline-end]:pe-1.5",
  sm: "min-h-7 gap-1 px-2.5 py-0.5 text-[0.8125rem] [--astrui-button-icon-size:0.875rem] has-data-[icon=inline-start]:ps-1.5 has-data-[icon=inline-end]:pe-1.5",
  default:
    "min-h-8 gap-1.5 px-2.5 py-1 text-sm [--astrui-button-icon-size:1rem] has-data-[icon=inline-start]:ps-2 has-data-[icon=inline-end]:pe-2",
  lg: "min-h-9 gap-1.5 px-3 py-1 text-sm [--astrui-button-icon-size:1rem] has-data-[icon=inline-start]:ps-2.5 has-data-[icon=inline-end]:pe-2.5",
  "icon-xs": "size-6 [--astrui-button-icon-size:0.75rem]",
  "icon-sm": "size-7 [--astrui-button-icon-size:0.875rem]",
  icon: "size-8 [--astrui-button-icon-size:1rem]",
  "icon-lg": "size-9 [--astrui-button-icon-size:1rem]",
};

const variants = {
  default: "bg-surface-button text-surface-button-text",
  outlined: "border border-surface-border hover:bg-surface-alt",
  text: "hover:bg-surface-alt",
};

const colors = {
  primary: {},
  accent: {
    default: "bg-accent text-accent-text hover:bg-accent/90",
    outlined: "border-accent text-accent hover:bg-accent/10",
    text: "text-accent hover:bg-accent/10",
  },
  error: {
    default: "bg-red-700 text-white hover:bg-red-800",
    outlined:
      "border-red-600 text-red-700 hover:bg-red-500/10 dark:text-red-300",
    text: "text-red-700 hover:bg-red-500/10 dark:text-red-300",
  },
  muted: {
    default: "bg-surface-active text-surface-text",
    outlined: "text-surface-text-muted",
    text: "text-surface-text-muted",
  },
} satisfies Record<string, Partial<Record<keyof typeof variants, string>>>;

export function Button({
  variant,
  color = "primary",
  size = "default",
  bgColor,
  type = "button",
  disabled,
  className,
  style,
  ...props
}: ButtonProps) {
  const styleVariant = variant ?? "default";
  const colorClasses: Partial<Record<keyof typeof variants, string>> =
    colors[color];
  return (
    <button
      {...props}
      data-variant={styleVariant}
      type={type}
      disabled={disabled}
      style={{ backgroundColor: bgColor, ...style }}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&>svg]:shrink-0 [&>svg]:max-h-(--astrui-button-icon-size) [&>svg]:max-w-(--astrui-button-icon-size)",
        sizes[size],
        variants[styleVariant],
        colorClasses[styleVariant],
        className,
        disabled && "pointer-events-none opacity-50",
      )}
    />
  );
}
