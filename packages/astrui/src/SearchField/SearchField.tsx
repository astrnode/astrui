import { useState } from "react";
import { Button } from "../Button/index.js";
import { withoutClickPropagation } from "../internal/withoutClickPropagation.js";
import { Input, type InputProps } from "../Input/index.js";
import { cn } from "../internal/cn.js";

export type SearchFieldProps = Omit<
  Extract<InputProps, { multiline?: false }>,
  "multiline" | "startAdornment" | "endAdornment" | "fullWidth"
> & {
  onClear?: () => void;
  className?: string;
  fieldClassName?: string;
};

export function SearchField({
  value,
  defaultValue,
  onChange,
  onClear,
  className,
  fieldClassName,
  ...props
}: SearchFieldProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue ?? "");
  const shownValue = value ?? uncontrolledValue;

  return (
    <div className={cn("flex items-center rounded bg-surface-alt px-1", className)}>
      <span
        aria-hidden="true"
        className="relative ms-1 size-3 shrink-0 rounded-full border border-current text-surface-icon after:absolute after:-end-1 after:bottom-0 after:h-px after:w-1.5 after:rotate-45 after:bg-current"
      />
      <Input
        {...props}
        value={shownValue}
        onChange={(event) => {
          if (value === undefined) setUncontrolledValue(event.currentTarget.value);
          onChange?.(event);
        }}
        className={cn("min-w-0 bg-transparent ps-2", fieldClassName)}
      />
      {Boolean(shownValue) &&
        !props.disabled &&
        !props.readOnly &&
        (onClear || value === undefined) && (
          <Button
            size="icon-xs"
            variant="text"
            aria-label="Clear search"
            onClick={withoutClickPropagation(() => {
              if (value === undefined) setUncontrolledValue("");
              onClear?.();
            })}
          >
            <span aria-hidden="true">×</span>
          </Button>
        )}
    </div>
  );
}
