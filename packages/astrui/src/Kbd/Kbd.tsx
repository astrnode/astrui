import { cn } from "../internal/cn.js";

export type KbdProps = React.ComponentPropsWithoutRef<"kbd">;

export const Kbd = ({ className, ...props }: KbdProps) => (
  <kbd
    data-slot="kbd"
    className={cn(
      "pointer-events-none inline-flex h-5 w-fit min-w-5 select-none items-center justify-center gap-1 rounded-sm bg-surface-alt px-1 font-sans text-xs font-medium text-surface-text-muted",
      "[&_svg:not([class*='size-'])]:size-3",
      className,
    )}
    {...props}
  />
);

export type KbdGroupProps = React.ComponentPropsWithoutRef<"span">;

export const KbdGroup = ({ className, ...props }: KbdGroupProps) => (
  <span
    data-slot="kbd-group"
    className={cn("inline-flex items-center gap-1", className)}
    {...props}
  />
);
