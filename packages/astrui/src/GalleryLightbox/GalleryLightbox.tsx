import { Button } from "../Button/index.js";
import { withoutClickPropagation } from "../internal/withoutClickPropagation.js";
import { Modal } from "../Modal/index.js";
import { cn } from "../internal/cn.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const MAX_VISIBLE_THUMBNAILS = 8;

export type GalleryBrowserImage = {
  id: string;
  src: string;
  alt?: string;
  thumbnailSrc?: string;
};

export type GalleryLightboxProps = {
  images: readonly GalleryBrowserImage[];
  initialIndex?: number;
  onDownload?: (image: GalleryBrowserImage) => void | Promise<void>;
  onError?: (error: unknown) => void;
  onClose: () => void;
};

const wrapIndex = (index: number, length: number) =>
  length > 0 ? ((Math.trunc(index) % length) + length) % length : 0;

export const GalleryLightbox = ({
  images,
  initialIndex = 0,
  onDownload,
  onError,
  onClose,
}: GalleryLightboxProps) => {
  const [currentIndex, setCurrentIndex] = useState(() =>
    wrapIndex(initialIndex, images.length),
  );
  const [isDownloading, setIsDownloading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const thumbnailsRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const currentImage = images[currentIndex];
  const currentImageId = currentImage?.id;
  const hasMultipleImages = images.length > 1;
  const fullscreenSupported =
    typeof document !== "undefined" && document.fullscreenEnabled;

  const selectImage = useCallback(
    (index: number) => {
      setCurrentIndex(wrapIndex(index, images.length));
    },
    [images.length],
  );

  const selectPrevious = useCallback(() => {
    setCurrentIndex((index) => wrapIndex(index - 1, images.length));
  }, [images.length]);

  const selectNext = useCallback(() => {
    setCurrentIndex((index) => wrapIndex(index + 1, images.length));
  }, [images.length]);

  const updateThumbnailScroll = useCallback(() => {
    const thumbnails = thumbnailsRef.current;
    if (!thumbnails) return;

    setCanScrollBack(thumbnails.scrollLeft > 1);
    setCanScrollForward(
      thumbnails.scrollLeft + thumbnails.clientWidth <
        thumbnails.scrollWidth - 1,
    );
  }, []);

  const close = useCallback(async () => {
    if (
      typeof document !== "undefined" &&
      document.fullscreenElement === lightboxRef.current
    ) {
      await document.exitFullscreen().catch(() => undefined);
    }
    onClose();
  }, [onClose]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement === lightboxRef.current) {
        await document.exitFullscreen();
      } else {
        await lightboxRef.current?.requestFullscreen();
      }
    } catch (error) {
      onError?.(error);
    }
  }, [onError]);

  const downloadCurrentImage = async (
    image: GalleryBrowserImage,
    download: NonNullable<GalleryLightboxProps["onDownload"]>,
  ) => {
    setIsDownloading(true);
    try {
      await download(image);
    } catch (error) {
      onError?.(error);
    } finally {
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    returnFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closeButtonRef.current?.focus();

    return () => returnFocusRef.current?.focus();
  }, []);

  useEffect(() => {
    if (currentIndex < images.length) return;
    setCurrentIndex(Math.max(images.length - 1, 0));
  }, [currentIndex, images.length]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!lightboxRef.current?.contains(document.activeElement)) return;
      if (event.key === "ArrowLeft" && hasMultipleImages) {
        event.preventDefault();
        selectPrevious();
      } else if (event.key === "ArrowRight" && hasMultipleImages) {
        event.preventDefault();
        selectNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasMultipleImages, selectNext, selectPrevious]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === lightboxRef.current);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    updateThumbnailScroll();
    window.addEventListener("resize", updateThumbnailScroll);
    return () => window.removeEventListener("resize", updateThumbnailScroll);
  }, [images.length, updateThumbnailScroll]);

  useEffect(() => {
    if (currentImageId === undefined) return;
    const selectedThumbnail = thumbnailsRef.current?.querySelector(
      `[data-gallery-thumbnail="${CSS.escape(currentImageId)}"]`,
    );
    selectedThumbnail?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [currentImageId]);

  const thumbnailStripStyle = useMemo(
    () => ({
      maxWidth: `min(calc(100vw - 6rem), ${MAX_VISIBLE_THUMBNAILS * 4.5}rem)`,
    }),
    [],
  );

  if (!currentImage) return null;

  return (
    <Modal
      aria-label="Image gallery"
      className="h-full w-full translate-y-0 rounded-none bg-black p-0 text-white"
      backdropClassName="bg-black backdrop-blur-none"
      onClose={() => void close()}
      open
      zIndex={100000}
    >
      <div
        className="relative h-full w-full overflow-hidden bg-black"
        data-testid="gallery-lightbox"
        ref={lightboxRef}
      >
        <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent px-4 py-3 sm:px-6">
          <div
            aria-live="polite"
            className="font-medium"
            data-testid="gallery-lightbox-counter"
          >
            {currentIndex + 1}/{images.length}
          </div>
          <div className="flex items-center gap-1">
            {fullscreenSupported && (
              <Button
                size="sm"
                variant="text"
                aria-label={
                  isFullscreen ? "Exit fullscreen" : "Enter fullscreen"
                }
                className="text-white hover:bg-white/15"
                onClick={withoutClickPropagation(() => void toggleFullscreen())}
                title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              >
                {isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              </Button>
            )}
            {onDownload && (
              <Button
                size="sm"
                variant="text"
                aria-label="Download image"
                className="text-white hover:bg-white/15"
                disabled={isDownloading}
                onClick={withoutClickPropagation(
                  () => void downloadCurrentImage(currentImage, onDownload),
                )}
                title="Download image"
              >
                Download
              </Button>
            )}
            <Button
              size="icon"
              variant="text"
              aria-label="Close gallery"
              className="text-white hover:bg-white/15"
              onClick={withoutClickPropagation(() => void close())}
              ref={closeButtonRef}
              title="Close gallery"
            >
              <span aria-hidden="true" className="text-lg leading-none">×</span>
            </Button>
          </div>
        </div>

        <div className="flex h-full items-center justify-center px-12 pb-28 pt-16 sm:px-20 sm:pb-32">
          <img
            alt={
              currentImage.alt ??
              `Gallery image ${currentIndex + 1} of ${images.length}`
            }
            className="max-h-full max-w-full select-none object-contain"
            data-testid="gallery-lightbox-image"
            draggable={false}
            src={currentImage.src}
          />
        </div>

        {hasMultipleImages && (
          <>
            <Button
              size="icon"
              variant="text"
              aria-label="Previous image"
              className="absolute left-2 top-1/2 z-20 -translate-y-1/2 bg-black/35 text-white hover:bg-white/15 sm:left-4"
              onClick={withoutClickPropagation(selectPrevious)}
              title="Previous image"
            >
              <span aria-hidden="true" className="text-lg leading-none">‹</span>
            </Button>
            <Button
              size="icon"
              variant="text"
              aria-label="Next image"
              className="absolute right-2 top-1/2 z-20 -translate-y-1/2 bg-black/35 text-white hover:bg-white/15 sm:right-4"
              onClick={withoutClickPropagation(selectNext)}
              title="Next image"
            >
              <span aria-hidden="true" className="text-lg leading-none">›</span>
            </Button>
          </>
        )}

        <div className="absolute inset-x-0 bottom-3 z-20 flex items-center justify-center gap-1 px-2 sm:bottom-4">
          {hasMultipleImages && canScrollBack && (
            <Button
              size="icon"
              variant="text"
              aria-label="Scroll thumbnails backward"
              className="shrink-0 bg-black/50 text-white hover:bg-white/15"
              onClick={withoutClickPropagation(() =>
                thumbnailsRef.current?.scrollBy({
                  behavior: "smooth",
                  left: -thumbnailsRef.current.clientWidth * 0.8,
                }),
              )}
              title="Scroll thumbnails backward"
            >
              <span aria-hidden="true" className="text-lg leading-none">‹</span>
            </Button>
          )}
          <div
            className="flex gap-2 overflow-x-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            data-testid="gallery-lightbox-thumbnails"
            onScroll={updateThumbnailScroll}
            ref={thumbnailsRef}
            style={thumbnailStripStyle}
          >
            {images.map((image, index) => (
              <button
                aria-label={`View image ${index + 1}`}
                aria-pressed={index === currentIndex}
                className={cn(
                  "h-14 w-14 shrink-0 overflow-hidden rounded border-2 bg-black sm:h-16 sm:w-16",
                  index === currentIndex
                    ? "border-white"
                    : "border-transparent opacity-65 hover:opacity-100",
                )}
                data-gallery-thumbnail={image.id}
                key={image.id}
                onClick={() => selectImage(index)}
                type="button"
              >
                <img
                  alt=""
                  className="h-full w-full object-cover"
                  draggable={false}
                  src={image.thumbnailSrc ?? image.src}
                />
              </button>
            ))}
          </div>
          {hasMultipleImages && canScrollForward && (
            <Button
              size="icon"
              variant="text"
              aria-label="Scroll thumbnails forward"
              className="shrink-0 bg-black/50 text-white hover:bg-white/15"
              onClick={withoutClickPropagation(() =>
                thumbnailsRef.current?.scrollBy({
                  behavior: "smooth",
                  left: thumbnailsRef.current.clientWidth * 0.8,
                }),
              )}
              title="Scroll thumbnails forward"
            >
              <span aria-hidden="true" className="text-lg leading-none">›</span>
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
