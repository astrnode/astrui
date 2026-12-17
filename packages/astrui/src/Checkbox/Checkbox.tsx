import { useMergeRefs } from "@floating-ui/react";
import {
  useLayoutEffect,
  useRef,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";
import { cn } from "../internal/cn.js";

export type CheckboxProps = Omit<
  ComponentPropsWithRef<"input">,
  "children" | "onChange" | "size" | "type"
> & {
  checkedIcon?: ReactNode;
  icon?: ReactNode;
  indeterminate?: boolean;
  indeterminateIcon?: ReactNode;
  label?: ReactNode;
  labelClassName?: string;
  labelPlacement?: "end" | "start" | "top" | "bottom";
  onChange?: (event: ChangeEvent<HTMLInputElement>, checked: boolean) => void;
  size?: "small" | "medium" | "large";
};

const labelDirections = {
  end: "flex-row",
  start: "flex-row-reverse",
  top: "flex-col-reverse",
  bottom: "flex-col",
};

const indicatorStyles =
  "pointer-events-none size-full place-items-center rounded border peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2";
const checkedStyles = "border-accent bg-accent text-accent-text";

export function Checkbox({
  checkedIcon,
  className,
  icon,
  indeterminate = false,
  indeterminateIcon,
  label,
  labelClassName,
  labelPlacement = "end",
  onChange,
  ref,
  size = "medium",
  ...props
}: CheckboxProps) {
  const element = useRef<HTMLInputElement>(null);
  const mergedRef = useMergeRefs([element, ref]);

  useLayoutEffect(() => {
    if (element.current) element.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label
      className={cn(
        "inline-flex items-center gap-2",
        labelDirections[labelPlacement],
        props.disabled && "cursor-not-allowed opacity-50",
        labelClassName,
      )}
    >
      <span
        className={cn(
          "relative inline-flex shrink-0",
          size === "small" && "size-4",
          size === "medium" && "size-5",
          size === "large" && "size-6",
        )}
      >
        <input
          {...props}
          ref={mergedRef}
          type="checkbox"
          aria-checked={indeterminate ? "mixed" : props["aria-checked"]}
          data-indeterminate={indeterminate}
          className={cn(
            "peer absolute inset-0 z-10 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed",
            className,
          )}
          onChange={(event) => {
            event.currentTarget.indeterminate = indeterminate;
            onChange?.(event, event.currentTarget.checked);
          }}
        />
        {indeterminate ? (
          <span aria-hidden="true" className={cn(indicatorStyles, checkedStyles, "grid")}>
            {indeterminateIcon ?? <span className="h-0.5 w-1/2 rounded bg-current" />}
          </span>
        ) : (
          <>
            <span
              aria-hidden="true"
              className={cn(indicatorStyles, "grid border-surface-icon bg-surface-default peer-checked:hidden")}
            >
              {icon}
            </span>
            <span aria-hidden="true" className={cn(indicatorStyles, checkedStyles, "hidden peer-checked:grid")}>
              {checkedIcon ?? <span className="-mt-0.5 h-1/3 w-3/5 -rotate-45 border-b-2 border-l-2 border-current" />}
            </span>
          </>
        )}
      </span>
      {props.required && label ? (
        <span>{label}<span aria-hidden="true"> *</span></span>
      ) : label}
    </label>
  );
}
