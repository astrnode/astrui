import { useId, useRef, useState } from "react";
import { Button } from "../Button/index.js";
import { Input } from "../Input/index.js";

export type CopyFieldProps = { label: string; value: string };

export function CopyField({ label, value }: CopyFieldProps) {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ value: string; copied: boolean }>();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus({ value, copied: true });
    } catch {
      field.current?.focus();
      field.current?.select();
      setStatus({ value, copied: false });
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <Input
          id={id}
          ref={field}
          className="min-w-0 flex-1 select-text"
          value={value}
          readOnly
        />
        <Button
          aria-label={`Copy ${label.toLowerCase()}`}
          variant="outlined"
          className="inline-flex shrink-0 items-center gap-1"
          onClick={() => void copy()}
        >
          {status?.value === value && status.copied ? "Copied!" : "Copy"}
        </Button>
      </div>
      <p role="status" className="text-sm text-txt-muted">
        {status?.value === value &&
          (status.copied
            ? "Copied to the clipboard."
            : "Text selected. Use your browser’s Copy command.")}
      </p>
    </div>
  );
}
