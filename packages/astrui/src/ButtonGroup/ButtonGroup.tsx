import type { ComponentPropsWithRef } from "react";
import { cn } from "../internal/cn.js";

export type ButtonGroupProps = ComponentPropsWithRef<"div">;

export function ButtonGroup({ className, ...props }: ButtonGroupProps) {
  return (
    <div
      role="group"
      {...props}
      className={cn("astrui-button-group inline-flex", className)}
    />
  );
}
