import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../internal/cn.js";

type FieldAppearance = {
  error?: boolean;
  fullWidth?: boolean;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
};

type NativeInputProps = ComponentPropsWithRef<"input"> & { multiline?: false };
type NativeTextareaProps = ComponentPropsWithRef<"textarea"> & {
  multiline: true;
  minRows?: number;
  maxRows?: number;
};

export type InputProps = FieldAppearance & (NativeInputProps | NativeTextareaProps);

export function Input({
  error,
  fullWidth,
  startAdornment,
  endAdornment,
  ...props
}: InputProps) {
  const invalid = props["aria-invalid"] ?? error;
  const className = cn(
    "w-full rounded border-none p-1 text-surface-text bg-surface-alt focus-visible:outline-2 focus-visible:outline-accent",
    invalid && invalid !== "false" && "outline outline-surface-red focus-visible:outline-surface-red",
    props.disabled && "opacity-50",
    props.className,
  );

  let field: ReactNode;
  if (props.multiline) {
    const { multiline, minRows = 1, maxRows, rows, style, ...attributes } = props;
    field = (
      <textarea
        autoComplete="off"
        {...attributes}
        rows={rows ?? minRows}
        aria-invalid={invalid}
        className={cn(className, rows === undefined && "[field-sizing:content]")}
        style={{
          minHeight: rows === undefined ? `${minRows}lh` : undefined,
          maxHeight: maxRows === undefined ? undefined : `${maxRows}lh`,
          ...style,
        }}
      />
    );
  } else {
    const { multiline, ...attributes } = props;
    field = (
      <input autoComplete="off" {...attributes} aria-invalid={invalid} className={className} />
    );
  }

  if (startAdornment == null && endAdornment == null) return field;
  return (
    <div className={cn("flex items-center gap-2 rounded bg-surface-alt px-1", fullWidth && "w-full")}>
      {startAdornment}
      {field}
      {endAdornment}
    </div>
  );
}
