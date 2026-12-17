import { cn } from "../internal/cn.js";

export type InlineCodeProps = React.ComponentPropsWithoutRef<"code">;

export const InlineCode = ({ className, ...props }: InlineCodeProps) => (
  <code
    {...props}
    className={cn(
      "box-decoration-clone whitespace-pre-wrap break-words rounded-[5px] border border-surface-border px-1 py-0.5 font-mono text-xs",
      className,
    )}
  />
);
