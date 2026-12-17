import {
  useEffect,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { Card, CardDetails, CardText } from "../Card/index.js";
import { Button } from "../Button/index.js";
import { withoutClickPropagation } from "../internal/withoutClickPropagation.js";
import { Image, type ImageProps } from "../Image/index.js";
import { Spinner } from "../Spinner/index.js";
import { cn } from "../internal/cn.js";

export type ImageCrop = { x: number; y: number; width: number; height: number };

export function getCenteredImageCrop(
  width: number,
  height: number,
  aspect: number,
): ImageCrop {
  const ratio = width / height;
  const cropWidth = ratio > aspect ? (100 * aspect) / ratio : 100;
  const cropHeight = ratio < aspect ? (100 * ratio) / aspect : 100;
  return {
    x: (100 - cropWidth) / 2,
    y: (100 - cropHeight) / 2,
    width: cropWidth,
    height: cropHeight,
  };
}

export type CroppedImageProps = ImageProps & {
  crop?: ImageCrop | null;
  imageClassName?: string;
};

export function CroppedImage({
  crop,
  className,
  imageClassName,
  ...props
}: CroppedImageProps) {
  return (
    <div className={cn("relative size-full overflow-hidden", className)}>
      {crop && crop.height > 0 && crop.width > 0 ? (
        <div
          className="absolute"
          style={{
            height: `${10000 / crop.height}%`,
            width: `${10000 / crop.width}%`,
            left: `${(-crop.x * 100) / crop.width}%`,
            top: `${(-crop.y * 100) / crop.height}%`,
          }}
        >
          <Image {...props} className={imageClassName} />
        </div>
      ) : (
        <Image {...props} className={imageClassName} />
      )}
    </div>
  );
}

export type MediaCardProps = {
  title: ReactNode;
  image?: CroppedImageProps;
  loading?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
};

export function MediaCard({
  title,
  image,
  loading,
  className,
  ...props
}: MediaCardProps) {
  return (
    <Card className={cn("bg-surface-alt", className)} {...props}>
      {loading && (
        <div className="flex size-full items-center justify-center">
          <Spinner size="lg" color="accent" label="Loading" />
        </div>
      )}
      {image && !loading && (
        <CroppedImage
          {...image}
          className={cn(
            "absolute inset-0 transition-transform duration-300 motion-safe:group-hover:scale-110",
            image.className,
          )}
        />
      )}
      <CardDetails>
        <CardText>{title}</CardText>
      </CardDetails>
    </Card>
  );
}

export type GalleryThumbnailProps = {
  image: ImageProps;
  label: string;
  onOpen: () => void;
  actions?: ReactNode;
  selected?: boolean;
  className?: string;
};

export function GalleryThumbnail({
  image,
  label,
  onOpen,
  actions,
  selected,
  className,
}: GalleryThumbnailProps) {
  return (
    <div
      className={cn(
        "group relative aspect-square overflow-hidden rounded-md bg-surface-alt",
        className,
      )}
    >
      <Button
        size="icon"
        variant="text"
        aria-label={label}
        aria-pressed={selected}
        onClick={withoutClickPropagation(onOpen)}
        className="absolute inset-0 size-full overflow-hidden rounded-md p-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
      >
        <Image {...image} />
      </Button>
      {actions && (
        <div className="absolute end-1 top-1 flex gap-1 rounded bg-surface-default/90">
          {actions}
        </div>
      )}
    </div>
  );
}

export function MediaPopoverSurface({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      {...props}
      className={cn(
        "w-80 max-w-full overflow-hidden rounded-lg border border-surface-border bg-surface-default text-txt shadow-lg",
        className,
      )}
    />
  );
}

export type RefreshableImageProps = ImageProps & {
  expiresAt?: number;
  refreshBeforeMs?: number;
  refreshSource?: (signal: AbortSignal) => Promise<string>;
  onRefreshError?: (error: unknown) => void;
};

export function RefreshableImage({
  src,
  expiresAt,
  refreshBeforeMs = 60_000,
  refreshSource,
  onRefreshError,
  ...props
}: RefreshableImageProps) {
  const [replacement, setReplacement] = useState<{
    original: string;
    src: string;
  }>();
  useEffect(() => {
    if (
      !refreshSource ||
      expiresAt === undefined ||
      !Number.isFinite(expiresAt)
    )
      return;

    const controller = new AbortController();
    let timer: number | undefined;
    const refresh = () => {
      const delay = expiresAt - Date.now() - refreshBeforeMs;
      if (delay > 0) {
        timer = window.setTimeout(refresh, Math.min(delay, 2_147_483_647));
        return;
      }
      void Promise.resolve()
        .then(() => refreshSource(controller.signal))
        .then((newSource) => {
          if (!controller.signal.aborted)
            setReplacement({ original: src, src: newSource });
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) onRefreshError?.(error);
        });
    };

    refresh();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [src, expiresAt, refreshBeforeMs, refreshSource, onRefreshError]);

  return (
    <Image
      {...props}
      src={replacement?.original === src ? replacement.src : src}
    />
  );
}
