import { useEffect, useState, type ComponentPropsWithoutRef } from "react";
import { cn } from "../internal/cn.js";

export type ImageProps = Omit<ComponentPropsWithoutRef<"img">, "src"> & {
  src: string;
  blurDataUrl?: string;
};

export function Image({
  src,
  blurDataUrl,
  alt = "",
  className,
  ...props
}: ImageProps) {
  const [loadedSource, setLoadedSource] = useState<string>();

  useEffect(() => {
    if (!blurDataUrl) return;
    const preload = new window.Image();
    const reveal = () => setLoadedSource(src);
    preload.onload = reveal;
    preload.onerror = reveal;
    preload.src = src;
    return () => {
      preload.onload = null;
      preload.onerror = null;
    };
  }, [src, blurDataUrl]);

  const showPlaceholder = Boolean(blurDataUrl && loadedSource !== src);

  return (
    <img
      {...props}
      alt={alt}
      src={showPlaceholder ? blurDataUrl : src}
      className={cn(
        "h-full w-full object-cover transition-[scale,filter] duration-150",
        showPlaceholder && "scale-110 blur-md",
        className,
      )}
    />
  );
}
