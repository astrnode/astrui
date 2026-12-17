import { useId, useRef, useState, type ReactNode } from "react";
import ReactCrop from "react-image-crop";
import { Button } from "../Button/index.js";
import { Modal } from "../Modal/index.js";
import { CroppedImage, getCenteredImageCrop, type ImageCrop } from "./Media.js";

export type ImageCropDialogProps = {
  open: boolean;
  src: string;
  alt: string;
  aspect: number;
  value?: ImageCrop | null;
  onSave: (crop: ImageCrop | null) => Promise<void> | void;
  onClose: () => void;
  title?: ReactNode;
};

export function ImageCropDialog({ open, ...props }: ImageCropDialogProps) {
  return open ? (
    <OpenImageCropDialog key={props.src + ":" + props.aspect} {...props} open />
  ) : null;
}

function OpenImageCropDialog({
  src,
  alt,
  aspect,
  value,
  onSave,
  onClose,
  title = "Change crop",
}: ImageCropDialogProps) {
  const titleId = useId();
  const [crop, setCrop] = useState(value ?? null);
  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
  }>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const saving = useRef(false);
  const effective =
    crop ??
    (dimensions &&
      getCenteredImageCrop(dimensions.width, dimensions.height, aspect));

  const save = async () => {
    if (saving.current || !effective) return;
    saving.current = true;
    setPending(true);
    setError("");
    try {
      await onSave(crop);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "The crop could not be saved.",
      );
      return;
    } finally {
      saving.current = false;
      setPending(false);
    }
    onClose();
  };

  return (
    <Modal
      open
      aria-labelledby={titleId}
      onClose={pending ? undefined : onClose}
      className="max-h-[calc(100dvh-2rem)] w-[min(64rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-surface-border p-0 shadow-xl"
    >
      <header className="border-b border-surface-border px-5 py-4">
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
      </header>
      <div className="grid gap-4 p-5 md:grid-cols-[3fr_2fr]">
        <div className="flex min-w-0 items-center justify-center rounded-md bg-surface-alt p-3">
          <ReactCrop
            aspect={aspect}
            crop={effective && { ...effective, unit: "%" }}
            disabled={pending}
            keepSelection
            onChange={(_pixel, { x, y, width, height }) =>
              setCrop({ x, y, width, height })
            }
          >
            <img
              src={src}
              alt={alt}
              className="max-h-[50dvh] object-contain"
              onLoad={({ currentTarget }) =>
                setDimensions({
                  width: currentTarget.naturalWidth,
                  height: currentTarget.naturalHeight,
                })
              }
            />
          </ReactCrop>
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-medium">Preview</h3>
          <div
            className="overflow-hidden rounded-md bg-surface-alt"
            style={{ aspectRatio: aspect }}
          >
            <CroppedImage src={src} alt={alt} crop={effective} />
          </div>
        </div>
      </div>
      <footer className="flex flex-wrap justify-end gap-2 border-t border-surface-border px-5 py-4">
        {error && (
          <p
            className="me-auto text-sm text-red-600 dark:text-red-300"
            role="alert"
          >
            {error}
          </p>
        )}
        <Button
          variant="text"
          disabled={pending || !crop}
          onClick={() => setCrop(null)}
        >
          Reset
        </Button>
        <Button variant="outlined" disabled={pending} onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={pending || !effective} onClick={save}>
          {pending ? "Saving…" : "Save"}
        </Button>
      </footer>
    </Modal>
  );
}
