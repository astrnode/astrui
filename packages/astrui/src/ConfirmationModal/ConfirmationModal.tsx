import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "../Button/index.js";
import { Modal } from "../Modal/index.js";
import { Divider } from "../Divider/index.js";
import { cn } from "../internal/cn.js";

const confirmationLabels = {
  confirm: "Confirm",
  delete: "Delete Permanently",
  trash: "Move to Trash",
  deactivate: "Deactivate",
};

export type ConfirmationModalProps = {
  title?: ReactNode;
  children: ReactNode;
  type?: keyof typeof confirmationLabels;
  onConfirm: () => void | Promise<void>;
  failureMessage?: string;
  /** Close after calling onConfirm. Controlled async dialogs can defer closing. */
  closeOnConfirm?: boolean;
  open: boolean;
  onClose: () => void;
  className?: string;
  zIndex?: number;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  confirmDisabled?: boolean;
  pending?: boolean;
  error?: ReactNode;
};

export function ConfirmationModal({
  title,
  children,
  onConfirm,
  failureMessage = "The action could not be completed. Please try again.",
  closeOnConfirm = true,
  open,
  onClose,
  type = "confirm",
  className,
  zIndex,
  confirmLabel = confirmationLabels[type],
  cancelLabel = "Cancel",
  confirmDisabled,
  pending: controlledPending,
  error: controlledError,
}: ConfirmationModalProps) {
  const titleId = useId();
  const attempt = useRef<symbol | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState<string>();
  const pending = controlledPending || submitting;
  const error = controlledError ?? failure;

  useEffect(() => {
    if (!open) {
      setSubmitting(false);
      setFailure(undefined);
    }
    return () => {
      attempt.current = null;
    };
  }, [open]);

  async function confirm() {
    if (attempt.current || pending || confirmDisabled) return;

    const current = Symbol();
    attempt.current = current;
    setFailure(undefined);

    let succeeded = false;
    try {
      const result = onConfirm();
      if (result) {
        setSubmitting(true);
        await result;
      }
      succeeded = true;
    } catch (cause) {
      if (attempt.current === current) {
        setFailure(cause instanceof Error && cause.message ? cause.message : failureMessage);
      }
      return;
    } finally {
      if (attempt.current === current) {
        attempt.current = null;
        setSubmitting(false);
        if (succeeded && closeOnConfirm) onClose();
      }
    }
  }

  return (
    <Modal
      aria-label={title ? undefined : confirmationLabels[type]}
      aria-labelledby={title ? titleId : undefined}
      zIndex={zIndex}
      className={cn("mx-4 w-full max-w-96 overflow-hidden p-0", className)}
      open={open}
      onClose={pending ? undefined : onClose}
    >
      <div
        className="flex flex-col gap-2 p-4 text-left"
        aria-busy={pending || undefined}
      >
        {title && (
          <h2 id={titleId} className="text-xl">
            {title}
          </h2>
        )}
        <div className="py-2 text-txt/80">{children}</div>
        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-300">
            {error}
          </p>
        )}
        <Divider />
        <div className="flex justify-end gap-2">
          <Button
            variant="outlined"
            color="muted"
            onClick={onClose}
            disabled={pending}
          >
            {cancelLabel}
          </Button>
          <Button
            color={type === "confirm" ? "primary" : "error"}
            onClick={() => void confirm()}
            disabled={pending || confirmDisabled}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
