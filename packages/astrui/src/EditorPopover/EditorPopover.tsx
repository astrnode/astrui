import { useState, type ReactNode } from "react";
import { Button } from "../Button/index.js";
import { Input } from "../Input/index.js";
import { Popover, type PopoverAnchor } from "../Popover/index.js";

export type LinkEditorValue = { text: string; href: string };

export type LinkEditorPopoverProps = {
  anchorEl: PopoverAnchor | null;
  value?: LinkEditorValue;
  onApply: (value: LinkEditorValue) => void;
  onRemove?: () => void;
  onClose: () => void;
  applyLabel?: ReactNode;
};

export function LinkEditorPopover({
  anchorEl,
  ...props
}: LinkEditorPopoverProps) {
  return anchorEl ? (
    <OpenLinkEditorPopover anchorEl={anchorEl} {...props} />
  ) : null;
}

function OpenLinkEditorPopover({
  anchorEl,
  value,
  onApply,
  onRemove,
  onClose,
  applyLabel = "Apply",
}: LinkEditorPopoverProps) {
  const [text, setText] = useState(value?.text ?? "");
  const [href, setHref] = useState(value?.href ?? "");
  const [invalid, setInvalid] = useState(false);

  return (
    <Popover
      anchorEl={anchorEl}
      open
      placement="bottom-start"
      onClose={onClose}
      aria-label="Edit link"
      className="w-80 max-w-[calc(100vw-1rem)]"
    >
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          try {
            const url = new URL(href.trim());
            if (
              !["https:", "http:", "mailto:", "tel:"].includes(url.protocol)
            ) {
              setInvalid(true);
              return;
            }
          } catch {
            setInvalid(true);
            return;
          }
          onApply({ text: text.trim() || href.trim(), href: href.trim() });
          onClose();
        }}
      >
        <label className="flex flex-col gap-1 text-sm">
          Link text
          <Input
            value={text}
            onChange={(event) => setText(event.currentTarget.value)}
            placeholder="Use the URL as text"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          URL
          <Input
            value={href}
            onChange={(event) => {
              setHref(event.currentTarget.value);
              setInvalid(false);
            }}
            placeholder="https://example.com"
            required
            aria-invalid={invalid || undefined}
          />
        </label>
        {invalid && (
          <p className="text-xs text-red-600 dark:text-red-300" role="alert">
            Enter a valid link.
          </p>
        )}
        <div className="flex justify-end gap-2">
          {onRemove && (
            <Button
              variant="text"
              color="error"
              onClick={() => {
                onRemove();
                onClose();
              }}
            >
              Remove link
            </Button>
          )}
          <Button type="submit">{applyLabel}</Button>
        </div>
      </form>
    </Popover>
  );
}
