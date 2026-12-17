import { useId, useState, type ReactNode } from "react";
import { cn } from "../internal/cn.js";

export type FileDropzoneProps = {
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  children?: ReactNode;
};

export function FileDropzone({
  onFiles,
  accept,
  multiple,
  disabled,
  children = "Choose files or drop them here",
}: FileDropzoneProps) {
  const id = useId();
  const [dragging, setDragging] = useState(false);
  const selectFiles = (list: FileList | null) => {
    if (disabled || !list?.length) return;
    const filters =
      accept
        ?.toLowerCase()
        .split(",")
        .map((term) => term.trim())
        .filter(Boolean) ?? [];
    const files = Array.from(list).filter(
      (file) =>
        !filters.length ||
        filters.some((term) => {
          if (term.startsWith("."))
            return file.name.toLowerCase().endsWith(term);
          if (term.endsWith("/*"))
            return file.type.startsWith(term.slice(0, -1));
          return file.type === term;
        }),
    );
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
  };

  return (
    <div
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = disabled ? "none" : "copy";
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        selectFiles(event.dataTransfer.files);
      }}
      className={cn(
        "relative rounded-md border border-dashed border-surface-border bg-surface-alt",
        dragging && "border-accent bg-accent/10",
        disabled && "opacity-50",
      )}
    >
      <input
        id={id}
        type="file"
        className="peer sr-only"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(event) => {
          selectFiles(event.currentTarget.files);
          event.currentTarget.value = "";
        }}
      />
      <label
        htmlFor={id}
        className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-md p-3 text-center text-sm peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-disabled:cursor-not-allowed"
      >
        {children ?? "Choose files or drop them here"}
      </label>
    </div>
  );
}
