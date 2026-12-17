import { Button } from "../Button/index.js";
import { Divider } from "../Divider/index.js";
import { withoutClickPropagation } from "../internal/withoutClickPropagation.js";
import { Popover } from "../Popover/index.js";
import { cn } from "../internal/cn.js";
import {
  Fragment,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
export type FloatingToolbarItem = {
  content: ReactNode;
  id: string;
  section: string;
};

export type FloatingToolbarProps = {
  ariaLabel: string;
  className?: string;
  items: FloatingToolbarItem[];
  /** Keep the editor mode visible at the right edge, including when tools overflow. */
  trailingContent?: ReactNode;
  horizontalOffset?: number;
  layoutKey?: string;
  requestedItemId?: string | null;
  sticky?: boolean;
  testId?: string;
  hidden?: boolean;
  moreLabel?: string;
};

export const ToolbarDivider = () => (
  <Divider
    orientation="vertical"
    aria-hidden="true"
    className="mx-1 min-h-[calc(100%-0.5rem)] bg-border-primary"
    data-toolbar-divider
  />
);

const getOuterWidth = (element: HTMLElement) => {
  const style = window.getComputedStyle(element);
  return (
    element.getBoundingClientRect().width +
    Number.parseFloat(style.marginLeft || "0") +
    Number.parseFloat(style.marginRight || "0")
  );
};

const getHorizontalChrome = (element: HTMLElement) => {
  const style = window.getComputedStyle(element);
  return (
    Number.parseFloat(style.paddingLeft || "0") +
    Number.parseFloat(style.paddingRight || "0") +
    Number.parseFloat(style.borderLeftWidth || "0") +
    Number.parseFloat(style.borderRightWidth || "0")
  );
};

export const FloatingToolbar = ({
  ariaLabel,
  className,
  items,
  trailingContent,
  horizontalOffset = 0,
  layoutKey = "",
  requestedItemId,
  sticky = false,
  testId = "floating-toolbar",
  hidden = false,
  moreLabel = "More tools",
}: FloatingToolbarProps) => {
  const laneRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const overflowControlsRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const trailingRef = useRef<HTMLDivElement>(null);
  const [overflowedItemIds, setOverflowedItemIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [measuring, setMeasuring] = useState(true);
  const [visibleLaneLayout, setVisibleLaneLayout] = useState({
    centerOffset: 0,
    width: null as number | null,
  });
  const [overflowAnchorEl, setOverflowAnchorEl] = useState<HTMLElement | null>(
    null,
  );

  const itemSignature = useMemo(
    () => items.map((item) => `${item.id}:${item.section}`).join("|"),
    [items],
  );
  const visibleItems = measuring
    ? items
    : items.filter((item) => !overflowedItemIds.has(item.id));
  const hiddenItems = measuring
    ? []
    : items.filter((item) => overflowedItemIds.has(item.id));
  const hasOverflow = hiddenItems.length > 0;

  const measureVisibleLane = useCallback(() => {
    const lane = laneRef.current;
    if (!lane) return;

    const laneRect = lane.getBoundingClientRect();
    if (laneRect.width <= 0) return;

    const viewportWidth = document.documentElement.clientWidth;
    const visibleLeft = Math.max(0, laneRect.left);
    const visibleRight = Math.min(viewportWidth, laneRect.right);
    const visibleWidth = Math.max(0, visibleRight - visibleLeft);
    const visibleCenter = visibleLeft + visibleWidth / 2;
    const laneCenter = laneRect.left + laneRect.width / 2;

    setVisibleLaneLayout((current) => {
      const next = {
        centerOffset: visibleCenter - laneCenter,
        width: Math.max(0, visibleWidth - 16),
      };
      return current.centerOffset === next.centerOffset &&
        current.width === next.width
        ? current
        : next;
    });
  }, []);

  useLayoutEffect(() => {
    setMeasuring(true);
    measureVisibleLane();
  }, [itemSignature, layoutKey, measureVisibleLane]);

  useEffect(() => {
    const lane = laneRef.current;
    if (!lane || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      setMeasuring(true);
      measureVisibleLane();
    });
    observer.observe(lane);
    if (trailingRef.current) observer.observe(trailingRef.current);
    const handleWindowResize = () => {
      setMeasuring(true);
      measureVisibleLane();
    };
    window.addEventListener("resize", handleWindowResize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", handleWindowResize);
    };
  }, [measureVisibleLane]);

  useLayoutEffect(() => {
    if (!measuring || visibleLaneLayout.width === null) return;

    const surface = surfaceRef.current;
    const controls = controlsRef.current;
    const moreButton = moreButtonRef.current;
    if (!surface || !controls || !moreButton) return;

    const controlChildren = Array.from(controls.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );
    const controlsStyle = window.getComputedStyle(controls);
    const surfaceStyle = window.getComputedStyle(surface);
    const controlsGap = Number.parseFloat(controlsStyle.columnGap || "0");
    const surfaceGap = Number.parseFloat(surfaceStyle.columnGap || "0");
    const innerWidth = Math.max(
      0,
      visibleLaneLayout.width -
        getHorizontalChrome(surface) -
        (trailingRef.current
          ? getOuterWidth(trailingRef.current) + surfaceGap
          : 0),
    );

    let itemCount = 0;
    let sequenceWidth = 0;
    const prefixWidths = [0];
    controlChildren.forEach((child, index) => {
      if (index > 0) sequenceWidth += controlsGap;
      sequenceWidth += getOuterWidth(child);
      if (child.hasAttribute("data-toolbar-item")) {
        itemCount += 1;
        prefixWidths[itemCount] = sequenceWidth;
      }
    });

    let visibleCount = items.length;
    if (sequenceWidth > innerWidth + 0.5) {
      const controlsWidth = Math.max(
        0,
        innerWidth - getOuterWidth(moreButton) - surfaceGap,
      );
      visibleCount = 0;
      for (let index = 1; index < prefixWidths.length; index += 1) {
        if ((prefixWidths[index] ?? 0) <= controlsWidth + 0.5) {
          visibleCount = index;
        } else {
          break;
        }
      }
    }

    setOverflowedItemIds(
      new Set(items.slice(visibleCount).map((item) => item.id)),
    );
    setMeasuring(false);
  }, [itemSignature, items, measuring, visibleLaneLayout.width]);

  useEffect(() => {
    if (!hasOverflow) setOverflowAnchorEl(null);
  }, [hasOverflow]);

  useEffect(() => {
    if (hidden) setOverflowAnchorEl(null);
  }, [hidden]);

  const focusRequestedItem = useCallback(
    (container: HTMLElement | null) => {
      if (!container || !requestedItemId) return;
      const item = container.querySelector<HTMLElement>(
        `[data-toolbar-item="${CSS.escape(requestedItemId)}"]`,
      );
      if (!item) return;
      item.scrollIntoView({ block: "nearest", inline: "end" });
      const focusTarget = item.querySelector<HTMLElement>(
        "[data-toolbar-autofocus]",
      );
      focusTarget?.focus();
    },
    [requestedItemId],
  );

  useEffect(() => {
    if (!requestedItemId || measuring) return;
    if (!overflowedItemIds.has(requestedItemId)) {
      focusRequestedItem(controlsRef.current);
      return;
    }

    if (moreButtonRef.current) {
      setOverflowAnchorEl(moreButtonRef.current);
    }
  }, [focusRequestedItem, measuring, overflowedItemIds, requestedItemId]);

  useEffect(() => {
    if (!overflowAnchorEl || !requestedItemId) return;
    const timeoutId = window.setTimeout(
      () => focusRequestedItem(overflowControlsRef.current),
      0,
    );
    return () => window.clearTimeout(timeoutId);
  }, [focusRequestedItem, overflowAnchorEl, requestedItemId]);

  const renderItems = (
    toolbarItems: FloatingToolbarItem[],
    location: "main" | "overflow",
  ) =>
    toolbarItems.map((item, index) => {
      const previousItem = toolbarItems[index - 1];
      const showDivider =
        previousItem !== undefined && previousItem.section !== item.section;

      return (
        <Fragment key={item.id}>
          {showDivider && <ToolbarDivider />}
          <div
            className="flex shrink-0 items-center"
            data-toolbar-item={item.id}
            data-toolbar-location={location}
          >
            {item.content}
          </div>
        </Fragment>
      );
    });

  return (
    <div
      className={cn(
        "pointer-events-none flex w-full justify-center p-2 transition-opacity duration-200 motion-reduce:transition-none",
        sticky && "sticky top-0 left-0 z-10",
        hidden && "opacity-0",
        className,
      )}
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      data-testid={`${testId}-lane`}
      ref={laneRef}
    >
      <div
        aria-label={ariaLabel}
        className={cn(
          "flex w-fit max-w-full items-center gap-1 rounded-lg border border-surface-border bg-surface-default px-2 py-1 shadow-md",
          hidden ? "pointer-events-none" : "pointer-events-auto",
          measuring && "invisible",
        )}
        data-toolbar-measuring={measuring ? "true" : undefined}
        data-testid={testId}
        ref={surfaceRef}
        role="toolbar"
        style={{
          maxWidth: visibleLaneLayout.width ?? undefined,
          transform: `translateX(${visibleLaneLayout.centerOffset + horizontalOffset}px)`,
        }}
      >
        <div
          className={cn(
            "flex items-center gap-1",
            measuring ? "flex-none" : "min-w-0",
          )}
          data-testid={`${testId}-controls`}
          ref={controlsRef}
        >
          {renderItems(visibleItems, "main")}
        </div>
        {(measuring || hasOverflow) && items.length > 0 && (
          <Button
            size="icon-sm"
            variant="text"
            aria-label={moreLabel}
            className="flex-none"
            data-testid={`${testId}-more`}
            onClick={withoutClickPropagation((event) => {
              const anchor = event.currentTarget;
              setOverflowAnchorEl((current) => (current ? null : anchor));
            })}
            ref={moreButtonRef}
            title={moreLabel}
          >
            <span aria-hidden="true" className="text-lg leading-none">⋮</span>
          </Button>
        )}
        {trailingContent && (
          <div
            ref={trailingRef}
            className="flex shrink-0 items-center"
            data-toolbar-trailing
          >
            <ToolbarDivider />
            {trailingContent}
          </div>
        )}
      </div>
      <Popover
        anchorEl={overflowAnchorEl}
        aria-label={moreLabel}
        className="max-w-[calc(100vw-1rem)] p-1"
        data-testid={`${testId}-overflow`}
        onClose={() => setOverflowAnchorEl(null)}
        open={Boolean(overflowAnchorEl) && hasOverflow}
      >
        <div
          className="astrui-scrollbar flex max-w-full items-center gap-1 overflow-x-auto"
          ref={overflowControlsRef}
        >
          {renderItems(hiddenItems, "overflow")}
        </div>
      </Popover>
    </div>
  );
};
