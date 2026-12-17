import {
  useParentMenuLayer,
  useMenuLayer,
  MenuLayerProvider,
  MenuLayerFocus,
} from "../MenuLayer/index.js";
import { cn } from "../internal/cn.js";
import type { ComponentPropsWithoutRef } from "react";
import { createPortal } from "react-dom";
import { ModalContext } from "./ModalContext.js";

export type ModalProps = Omit<ComponentPropsWithoutRef<"div">, "onClose"> & {
  onClose?: () => void;
  open: boolean;
  children: React.ReactNode;
  zIndex?: number;
  backdropClassName?: string;
  containerClassName?: string;
};

export function Modal({
  open,
  onClose,
  children,
  className,
  backdropClassName,
  containerClassName,
  onClick,
  zIndex,
  ...props
}: ModalProps) {
  const parentLayer = useParentMenuLayer();
  const layer = useMenuLayer({
    open,
    baseZIndex: zIndex ?? 50,
    onDismiss: () => onClose?.(),
  });

  if (typeof document === "undefined") return null;

  const content = (
    <div
      ref={layer.setFloating}
      {...props}
      tabIndex={-1}
      aria-modal={open || undefined}
      role={open ? "dialog" : undefined}
      className={cn(
        "rounded bg-surface-default p-2 text-txt transition-all duration-300",
        className,
        open ? "translate-y-0" : "translate-y-52",
      )}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.(event);
      }}
    >
      {open && children}
    </div>
  );

  return createPortal(
    <MenuLayerProvider layer={layer} enabled={open}>
      <ModalContext.Provider value={{ open, onClose }}>
        <div
          onPointerDown={(event) => {
            if (
              !parentLayer ||
              layer.context.refs.floating.current?.contains(
                event.target as Node,
              )
            )
              return;
            event.preventDefault();
            event.stopPropagation();
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            layer.dismiss(event.nativeEvent, "backdropClick");
          }}
          style={{
            zIndex: layer.zIndex,
          }}
          className={cn(
            "fixed left-0 top-0 z-50 h-full w-full bg-black/75 backdrop-blur-sm transition-opacity duration-300",
            open ? "opacity-100" : "pointer-events-none opacity-0",
            backdropClassName,
          )}
        >
          <div
            className={cn(
              "flex h-full w-full items-center justify-center",
              containerClassName,
            )}
          >
            <MenuLayerFocus layer={layer}>{content}</MenuLayerFocus>
          </div>
        </div>
      </ModalContext.Provider>
    </MenuLayerProvider>,
    document.body,
  );
}
