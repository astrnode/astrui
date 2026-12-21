import type { ComponentPropsWithRef } from "react";
import { cn } from "../internal/cn.js";

export type SliderProps = Omit<ComponentPropsWithRef<"input">, "type">;

export function Slider({ className, ...props }: SliderProps) {
  return (
    <input
      {...props}
      type="range"
      className={cn(
        "h-6 w-full min-w-0 cursor-pointer accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    />
  );
}
