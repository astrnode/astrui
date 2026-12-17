import type { HTMLAttributes } from "react";
import { cn } from "../internal/cn.js";

export type TabProps = HTMLAttributes<HTMLDivElement> & {
  active?: boolean;
  children: React.ReactNode;
};

export const Tab = (props: TabProps) => {
  const { children, active, className, ...divProps } = props;
  return (
    <div
      {...divProps}
      className={cn(
        "inline-flex cursor-pointer flex-row items-center gap-1 rounded bg-surface-default px-2 py-2 text-txt transition-colors",
        active && "bg-primary text-primary-contrastText",
        className,
      )}
    >
      {children}
    </div>
  );
};
