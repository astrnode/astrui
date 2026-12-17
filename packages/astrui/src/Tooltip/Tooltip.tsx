import {
  FloatingArrow,
  FloatingPortal,
  arrow as positionArrow,
  autoUpdate,
  flip,
  offset,
  safePolygon,
  shift,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  type Placement,
} from "@floating-ui/react";
import {
  Fragment,
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type TouchEvent,
} from "react";
import { cn } from "../internal/cn.js";

export type TooltipProps = {
  children: ReactNode;
  title: ReactNode;
  placement?: Placement;
  disabled?: boolean;
  fullWidth?: boolean;
  inline?: boolean;
  arrow?: boolean;
  className?: string;
  id?: string;
  open?: boolean;
  onOpen?: (event?: Event) => void;
  onClose?: (event?: Event) => void;
  enterDelay?: number;
  leaveDelay?: number;
  enterTouchDelay?: number;
  leaveTouchDelay?: number;
  disableFocusListener?: boolean;
  disableHoverListener?: boolean;
  disableInteractive?: boolean;
  disableTouchListener?: boolean;
};

export function Tooltip({
  children,
  title,
  placement = "bottom",
  disabled,
  fullWidth,
  inline,
  arrow = true,
  className,
  id,
  open: controlledOpen,
  onOpen,
  onClose,
  enterDelay = 100,
  leaveDelay = 0,
  enterTouchDelay = 700,
  leaveTouchDelay = 1500,
  disableFocusListener,
  disableHoverListener,
  disableInteractive,
  disableTouchListener,
}: TooltipProps) {
  const generatedId = useId();
  const tooltipId = id ?? generatedId;
  const [uncontrolledOpen, setOpen] = useState(false);
  const enabled = !disabled && (Boolean(title) || title === 0);
  const open = enabled && (controlledOpen ?? uncontrolledOpen);
  const arrowRef = useRef<SVGSVGElement>(null);
  const touchTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (!enabled) setOpen(false);
    return () => clearTimeout(touchTimeout.current);
  }, [enabled, disableTouchListener]);

  function requestOpen(next: boolean, event?: Event) {
    if (controlledOpen === undefined) setOpen(next);
    if (next) onOpen?.(event);
    else onClose?.(event);
  }

  const { context, floatingStyles, refs } = useFloating({
    open,
    onOpenChange: requestOpen,
    placement,
    whileElementsMounted: autoUpdate,
    middleware: [offset(8), flip(), shift({ padding: 6 }), arrow && positionArrow({ element: arrowRef })],
  });
  const hover = useHover(context, {
    enabled: enabled && !disableHoverListener,
    delay: { open: enterDelay, close: leaveDelay },
    handleClose: disableInteractive ? null : safePolygon(),
    mouseOnly: true,
    move: false,
  });
  const focus = useFocus(context, { enabled: enabled && !disableFocusListener });
  const dismiss = useDismiss(context, { enabled, outsidePress: false });
  const { getReferenceProps, getFloatingProps } = useInteractions([hover, focus, dismiss]);

  function scheduleTouch(next: boolean, event: TouchEvent) {
    if (!enabled || disableTouchListener) return;
    clearTimeout(touchTimeout.current);
    const nativeEvent = event.nativeEvent;
    // A tap that ends before the open delay should never open the tooltip.
    if (!next && !open) return;
    touchTimeout.current = setTimeout(
      () => requestOpen(next, nativeEvent),
      next ? enterTouchDelay : leaveTouchDelay,
    );
  }

  const canDescribeChild =
    isValidElement<{ "aria-describedby"?: string }>(children) && children.type !== Fragment;
  const trigger = open && canDescribeChild
    ? cloneElement(children, {
        "aria-describedby": [children.props["aria-describedby"], tooltipId].filter(Boolean).join(" "),
      })
    : children;
  const Wrapper = inline ? "span" : "div";

  return (
    <>
      <Wrapper
        ref={refs.setReference}
        {...getReferenceProps({
          onTouchStart: (event: TouchEvent) => scheduleTouch(true, event),
          onTouchEnd: (event: TouchEvent) => scheduleTouch(false, event),
          onTouchCancel: (event: TouchEvent) => scheduleTouch(false, event),
          "aria-describedby": open && !canDescribeChild ? tooltipId : undefined,
        })}
        className={cn(
          inline ? "inline-flex min-w-0 max-w-full" : "h-fit",
          fullWidth && "w-full",
        )}
      >
        {trigger}
      </Wrapper>
      {open && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            {...getFloatingProps({
              id: tooltipId,
              role: "tooltip",
              style: floatingStyles,
              className: cn(
                "z-[1500] max-w-xs rounded bg-black px-2 py-1 text-[0.8rem] leading-snug text-white",
                disableInteractive && "pointer-events-none",
                className,
              ),
            })}
          >
            {title}
            {arrow && <FloatingArrow ref={arrowRef} context={context} width={10} height={5} fill="black" />}
          </div>
        </FloatingPortal>
      )}
    </>
  );
}
