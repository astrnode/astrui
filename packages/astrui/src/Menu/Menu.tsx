import {
  MenuLayerProvider,
  MenuLayerBackdrop,
  MenuLayerFocus,
  useMenuLayer,
} from "../MenuLayer/index.js";
import {
  FloatingPortal,
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useFloating,
  useMergeRefs,
  useInteractions,
  useRole,
  useTransitionStatus,
  useTransitionStyles,
  type Placement,
} from "@floating-ui/react";
import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type TransitionEventHandler,
} from "react";
import { cn } from "../internal/cn.js";

type HorizontalOrigin = "left" | "center" | "right" | number;
type VerticalOrigin = "top" | "center" | "bottom" | number;

export type MenuOrigin = {
  horizontal?: HorizontalOrigin;
  vertical?: VerticalOrigin;
};

export type MenuCloseReason = "backdropClick" | "escapeKeyDown";

export type MenuProps = Omit<HTMLAttributes<HTMLDivElement>, "onClose"> & {
  anchorEl?: HTMLElement | null | (() => HTMLElement | null);
  open: boolean;
  onClose?: (
    event: MouseEvent<HTMLDivElement> | KeyboardEvent<HTMLDivElement> | Event,
    reason: MenuCloseReason,
  ) => void;
  anchorOrigin?: MenuOrigin;
  transformOrigin?: MenuOrigin;
  disableAutoFocusItem?: boolean;
  disableScrollLock?: boolean;
  listClassName?: string;
  listStyle?: CSSProperties;
  keepMounted?: boolean;
  /** Keep the full menu frame inside this viewport inset; scroll oversized content. */
  viewportPadding?: number;
};

const defaultAnchorOrigin: Required<MenuOrigin> = {
  vertical: "bottom",
  horizontal: "left",
};

const defaultTransformOrigin: Required<MenuOrigin> = {
  vertical: "top",
  horizontal: "left",
};

const normalizeAxis = <T extends HorizontalOrigin | VerticalOrigin>(
  value: T | undefined,
  fallback: T,
) => {
  if (value === undefined) return fallback;
  return value;
};

const axisToAlignment = (value: HorizontalOrigin | VerticalOrigin) => {
  if (value === "left" || value === "top") return "start";
  if (value === "right" || value === "bottom") return "end";
  return undefined;
};

const axisValue = (value: HorizontalOrigin | VerticalOrigin, size: number) => {
  if (typeof value === "number") return value;
  if (value === "left" || value === "top") return 0;
  if (value === "right" || value === "bottom") return size;
  return size / 2;
};

const axisToCssValue = (value: HorizontalOrigin | VerticalOrigin) => {
  if (typeof value === "number") return `${value}px`;
  return value;
};

const resolvePlacement = (
  anchorOrigin: Required<MenuOrigin>,
  transformOrigin: Required<MenuOrigin>,
): Placement => {
  const anchorVertical =
    typeof anchorOrigin.vertical === "number"
      ? "center"
      : anchorOrigin.vertical;
  const transformVertical =
    typeof transformOrigin.vertical === "number"
      ? "center"
      : transformOrigin.vertical;
  const anchorHorizontal =
    typeof anchorOrigin.horizontal === "number"
      ? "center"
      : anchorOrigin.horizontal;
  const transformHorizontal =
    typeof transformOrigin.horizontal === "number"
      ? "center"
      : transformOrigin.horizontal;

  let side: "top" | "bottom" | "left" | "right" = "bottom";
  if (anchorVertical !== transformVertical) {
    side = anchorVertical === "top" ? "top" : "bottom";
  } else if (anchorHorizontal !== transformHorizontal) {
    side = anchorHorizontal === "right" ? "right" : "left";
  }

  const alignment =
    side === "top" || side === "bottom"
      ? axisToAlignment(anchorHorizontal)
      : axisToAlignment(anchorVertical);

  return alignment ? `${side}-${alignment}` : side;
};

const baseAlignmentOffset = (
  placement: Placement,
  referenceSize: number,
  floatingSize: number,
) => {
  if (placement.endsWith("-start")) return 0;
  if (placement.endsWith("-end")) return referenceSize - floatingSize;
  return (referenceSize - floatingSize) / 2;
};

export const Menu = (props: MenuProps) => {
  const {
    children,
    anchorEl,
    open,
    onClose,
    anchorOrigin,
    transformOrigin,
    disableAutoFocusItem,
    disableScrollLock,
    listClassName,
    listStyle,
    keepMounted,
    viewportPadding,
    className,
    style,
    ...rest
  } = props;
  const resolvedDisableAutoFocusItem = disableAutoFocusItem ?? true;
  const [lastAnchorEl, setLastAnchorEl] = useState<HTMLElement | null>(null);
  const [frozenPosition, setFrozenPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [lastPosition, setLastPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);

  const resolvedAnchorOrigin = useMemo(
    () => ({
      vertical: normalizeAxis(
        anchorOrigin?.vertical,
        defaultAnchorOrigin.vertical,
      ),
      horizontal: normalizeAxis(
        anchorOrigin?.horizontal,
        defaultAnchorOrigin.horizontal,
      ),
    }),
    [anchorOrigin],
  );

  const resolvedTransformOrigin = useMemo(
    () => ({
      vertical: normalizeAxis(
        transformOrigin?.vertical,
        defaultTransformOrigin.vertical,
      ),
      horizontal: normalizeAxis(
        transformOrigin?.horizontal,
        defaultTransformOrigin.horizontal,
      ),
    }),
    [transformOrigin],
  );

  const placement = useMemo(
    () => resolvePlacement(resolvedAnchorOrigin, resolvedTransformOrigin),
    [resolvedAnchorOrigin, resolvedTransformOrigin],
  );

  const resolvedAnchorEl = useMemo(
    () => (typeof anchorEl === "function" ? anchorEl() : anchorEl),
    [anchorEl],
  );
  const activeAnchorEl = resolvedAnchorEl ?? lastAnchorEl;

  const { refs, x, y, strategy, context } = useFloating({
    open,
    placement,
    strategy: viewportPadding === undefined ? "absolute" : "fixed",
    whileElementsMounted: autoUpdate,
    onOpenChange: (nextOpen, event) => {
      if (nextOpen || !onClose) return;
      const isEscapeKey =
        !!event &&
        "key" in event &&
        (event as { key: string }).key === "Escape";
      const closeReason = isEscapeKey ? "escapeKeyDown" : "backdropClick";
      onClose(event ?? new Event("dismiss"), closeReason);
    },
    middleware: [
      offset(({ rects, placement: nextPlacement }) => {
        const isVertical =
          nextPlacement.startsWith("top") || nextPlacement.startsWith("bottom");
        const referenceSize = isVertical
          ? rects.reference.width
          : rects.reference.height;
        const floatingSize = isVertical
          ? rects.floating.width
          : rects.floating.height;
        const anchorAxis = isVertical
          ? resolvedAnchorOrigin.horizontal
          : resolvedAnchorOrigin.vertical;
        const transformAxis = isVertical
          ? resolvedTransformOrigin.horizontal
          : resolvedTransformOrigin.vertical;
        const anchorPoint = axisValue(anchorAxis, referenceSize);
        const transformPoint = axisValue(transformAxis, floatingSize);
        const baseOffset = baseAlignmentOffset(
          nextPlacement,
          referenceSize,
          floatingSize,
        );
        return {
          mainAxis: 0,
          crossAxis: anchorPoint - transformPoint - baseOffset,
        };
      }),
      flip(
        viewportPadding === undefined
          ? undefined
          : { padding: viewportPadding },
      ),
      shift({ padding: viewportPadding ?? 8 }),
      ...(viewportPadding === undefined
        ? []
        : [
            size({
              padding: viewportPadding,
              apply({ availableHeight, availableWidth, elements }) {
                Object.assign(elements.floating.style, {
                  maxHeight: `${Math.max(0, availableHeight)}px`,
                  maxWidth: `${Math.max(0, availableWidth)}px`,
                  overflowY: "auto",
                });
              },
            }),
          ]),
    ],
  });

  const transitionStatus = useTransitionStatus(context);
  const { isMounted, styles: transitionStyles } = useTransitionStyles(context, {
    duration: 100,
    initial: { opacity: 0, transform: "scale(0.6)" },
    open: { opacity: 1, transform: "scale(1)" },
    close: { opacity: 0, transform: "scale(0.6)" },
  });

  useEffect(() => {
    if (resolvedAnchorEl) {
      setLastAnchorEl(resolvedAnchorEl);
    }
  }, [resolvedAnchorEl]);

  useEffect(() => {
    if (transitionStatus.status === "open") {
      setFrozenPosition(null);
      return;
    }
    if (transitionStatus.status === "close") {
      setFrozenPosition(
        lastPosition ?? (x != null && y != null ? { x, y } : null),
      );
    }
  }, [transitionStatus, lastPosition, x, y]);

  useEffect(() => {
    if (x == null || y == null) return;
    setLastPosition({ x, y });
  }, [x, y]);

  const effectivePosition =
    frozenPosition ?? (x != null && y != null ? { x, y } : lastPosition);

  useEffect(() => {
    refs.setReference(activeAnchorEl);
  }, [activeAnchorEl, refs]);

  const layer = useMenuLayer({
    open: open && Boolean(activeAnchorEl),
    lockScroll: !disableScrollLock,
    baseZIndex: Number(style?.zIndex ?? 1300),
    onDismiss: (event, reason) => onClose?.(event, reason),
  });
  const mergedFloatingRef = useMergeRefs([refs.setFloating, layer.setFloating]);
  const role = useRole(context, { role: "menu" });
  const { getFloatingProps } = useInteractions([role]);

  const shouldRender = keepMounted || isMounted;
  if (!shouldRender || !activeAnchorEl) return null;

  const { transform: transitionTransform, ...transitionStyleRest } =
    transitionStyles;
  const translateTransform = effectivePosition
    ? `translate(${effectivePosition.x}px, ${effectivePosition.y}px)`
    : "";
  const composedTransform = [translateTransform, transitionTransform]
    .filter(Boolean)
    .join(" ");

  const floatingProps = getFloatingProps({
    ...rest,
    className: cn(
      "z-[1300] origin-top-left shadow-lg outline outline-1 outline-surface-border/50",
      open ? undefined : "pointer-events-none",
      className,
    ),
    style: {
      ...style,
      zIndex: layer.zIndex,
      position: strategy,
      left: 0,
      top: 0,
      ...transitionStyleRest,
      transform: composedTransform || undefined,
      transformOrigin: `${axisToCssValue(
        resolvedTransformOrigin.horizontal,
      )} ${axisToCssValue(resolvedTransformOrigin.vertical)}`,
    },
  });

  const transitionHandler: TransitionEventHandler<HTMLDivElement> | undefined =
    typeof floatingProps.onTransitionEnd === "function"
      ? (floatingProps.onTransitionEnd as TransitionEventHandler<HTMLDivElement>)
      : undefined;

  return (
    <MenuLayerProvider layer={layer}>
      <MenuLayerBackdrop layer={layer} />
      <FloatingPortal>
        <MenuLayerFocus layer={layer}>
          <div
            {...floatingProps}
            ref={mergedFloatingRef}
            data-state={open ? "open" : "closed"}
            tabIndex={resolvedDisableAutoFocusItem ? -1 : 0}
            onTransitionEnd={transitionHandler}
          >
            <div
              className={cn("min-w-56 bg-surface-default p-2 text-txt", listClassName)}
              style={listStyle}
            >
              {children}
            </div>
          </div>
        </MenuLayerFocus>
      </FloatingPortal>
    </MenuLayerProvider>
  );
};
