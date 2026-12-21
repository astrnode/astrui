import {
  useParentMenuLayer,
  useMenuLayer,
  MenuLayerProvider,
  MenuLayerBackdrop,
  MenuLayerFocus,
} from "../MenuLayer/index.js";
import {
  FloatingFocusManager,
  FloatingPortal,
  autoUpdate,
  flip,
  offset,
  shift,
  useDismiss,
  useFloating,
  useMergeRefs,
  useInteractions,
  useRole,
  type Placement,
  type Middleware,
  type VirtualElement,
} from "@floating-ui/react";
import { cn } from "../internal/cn.js";
import { useEffect, type HTMLAttributes } from "react";

export type PopoverCloseReason = "escapeKeyDown" | "outsidePress";
export type PopoverAnchor = HTMLElement | VirtualElement;

export type PopoverProps = Omit<HTMLAttributes<HTMLDivElement>, "onClose"> & {
  anchorEl: PopoverAnchor | null;
  outsidePressBoundary?: HTMLElement | null;
  onClose?: (event: Event, reason: PopoverCloseReason) => void;
  open: boolean;
  placement?: Placement;
  portalRoot?: HTMLElement | null;
  /** Disable when an action transfers focus into another modal. */
  returnFocus?: boolean;
  /** Consume outside clicks with a transparent backdrop before dismissing. */
  blockingBackdrop?: boolean;
  /** Override positioning for content that needs viewport-aware sizing. */
  middleware?: Middleware[];
};

export const Popover = ({
  anchorEl,
  children,
  className,
  outsidePressBoundary,
  onClose,
  open,
  placement = "bottom-end",
  portalRoot,
  returnFocus = true,
  blockingBackdrop = false,
  middleware,
  ...rest
}: PopoverProps) => {
  const parentLayer = useParentMenuLayer();
  const isLayered = Boolean(parentLayer) || blockingBackdrop;
  const layer = useMenuLayer({
    open: open && Boolean(anchorEl) && isLayered,
    returnFocus,
    onDismiss: (event, reason) =>
      onClose?.(event, reason === "backdropClick" ? "outsidePress" : reason),
  });
  const { context, floatingStyles, refs } = useFloating({
    strategy: isLayered ? "fixed" : "absolute",
    middleware: middleware ?? [offset(8), flip(), shift({ padding: 8 })],
    // useDismiss supplies the pointer event when an outside press closes the popover.
    onOpenChange: (_nextOpen, event) => onClose?.(event!, "outsidePress"),
    open,
    placement,
    whileElementsMounted: autoUpdate,
  });
  const mergedRef = useMergeRefs([refs.setFloating, layer.setFloating]);
  const dismiss = useDismiss(context, {
    enabled: !isLayered,
    escapeKey: false,
    outsidePress: (event) =>
      !outsidePressBoundary?.contains(event.target as Node),
    outsidePressEvent: "pointerdown",
  });
  const role = useRole(context, { role: "dialog" });
  const { getFloatingProps } = useInteractions([dismiss, role]);

  useEffect(() => {
    refs.setReference(anchorEl);
  }, [anchorEl, refs]);

  useEffect(() => {
    if (!open || isLayered) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      onClose?.(event, "escapeKeyDown");
    };

    document.addEventListener("keydown", handleEscape, true);
    return () => document.removeEventListener("keydown", handleEscape, true);
  }, [onClose, open, isLayered]);

  if (!open || !anchorEl) return null;

  const content = (
    <div
      {...getFloatingProps(rest)}
      className={cn(
        "z-[1300] rounded-lg border border-surface-border bg-surface-default p-3 text-surface-text shadow-lg",
        className,
      )}
      ref={mergedRef}
      style={{
        ...floatingStyles,
        ...(isLayered ? { zIndex: layer.zIndex } : {}),
      }}
      tabIndex={-1}
    >
      {children}
    </div>
  );
  return (
    <MenuLayerProvider layer={layer} enabled={isLayered}>
      <MenuLayerBackdrop layer={layer} />
      <FloatingPortal root={isLayered ? undefined : (portalRoot ?? undefined)}>
        {isLayered ? (
          <MenuLayerFocus layer={layer}>{content}</MenuLayerFocus>
        ) : (
          <FloatingFocusManager
            context={context}
            modal={false}
            returnFocus={returnFocus}
          >
            {content}
          </FloatingFocusManager>
        )}
      </FloatingPortal>
    </MenuLayerProvider>
  );
};
