import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { cn } from "../internal/cn.js";

export type TextAreaProps = React.ComponentPropsWithoutRef<"textarea"> & {
  autoResize?: boolean;
};

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  function TextArea(
    { autoResize = true, className, disabled, onChange, value, ...props },
    forwardedRef,
  ) {
    const ref = useRef<HTMLTextAreaElement>(null);
    const [uncontrolledValue, setUncontrolledValue] = useState(
      props.defaultValue,
    );
    const content = value ?? uncontrolledValue;
    useImperativeHandle(forwardedRef, () => ref.current!, []);

    useEffect(() => {
      const textarea = ref.current;
      if (!autoResize || !textarea) return;
      const originalHeight = textarea.style.height;
      textarea.style.height = "auto";
      textarea.style.height = `${textarea.scrollHeight}px`;
      return () => {
        textarea.style.height = originalHeight;
      };
    }, [autoResize, content]);

    return (
      <textarea
        rows={1}
        {...props}
        ref={ref}
        value={value}
        disabled={disabled}
        className={cn(
          "w-full rounded border-none bg-surface-alt p-1 text-txt focus-visible:outline-2 focus-visible:outline-accent",
          autoResize && "resize-none",
          disabled && "opacity-50",
          className,
        )}
        onChange={(event) => {
          if (value === undefined) setUncontrolledValue(event.target.value);
          onChange?.(event);
        }}
      />
    );
  },
);
