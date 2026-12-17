import { useState } from "react";
import { cn } from "../internal/cn.js";

export type AvatarProps = { name: string; src?: string; className?: string };

export function Avatar({ name, src, className }: AvatarProps) {
  const [failedSource, setFailedSource] = useState<string>();
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-alt text-sm font-medium text-txt-muted",
        className,
      )}
    >
      {Array.from(name.trim())[0]?.toLocaleUpperCase() || "?"}
      {src && src !== failedSource && (
        <img
          alt=""
          src={src}
          onError={() => setFailedSource(src)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </span>
  );
}
