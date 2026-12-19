import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Image, type ImageProps } from "../Image/index.js";
import { cn } from "../internal/cn.js";

export type TransparencyPreviewProps = Omit<ComponentPropsWithoutRef<"div">, "children"> & {
  src: string;
  alt: string;
  imageProps?: Omit<ImageProps, "src" | "alt">;
  overlay?: ReactNode;
};

export function TransparencyPreview({
  src,
  alt,
  imageProps,
  overlay,
  className,
  ...props
}: TransparencyPreviewProps) {
  return (
    <div
      {...props}
      className={cn(
        "relative inline-flex max-w-full overflow-hidden bg-surface-alt [background-image:repeating-conic-gradient(var(--color-surface-active)_0%_25%,transparent_0%_50%)] [background-size:20px_20px]",
        className,
      )}
    >
      {src && (
        <Image
          {...imageProps}
          src={src}
          alt={alt}
          className={cn("block h-auto w-auto max-w-full max-h-[inherit] object-contain", imageProps?.className)}
        />
      )}
      {overlay && <div className="pointer-events-none absolute inset-0">{overlay}</div>}
    </div>
  );
}
