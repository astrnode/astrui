import {
  FloatingFocusManager,
  FloatingPortal,
  useFloating,
  type FloatingContext,
} from "@floating-ui/react";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type ReactElement,
  type RefObject,
} from "react";

export type MenuLayerCloseReason = "backdropClick" | "escapeKeyDown";
type RecordEntry = { id: symbol; parentId?: symbol; zIndex: number };
let entries: RecordEntry[] = [];
const listeners = new Set<() => void>();
const publish = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const snapshot = () => entries;

export interface MenuLayerState {
  id: symbol;
  parent: MenuLayerState | null;
  open: boolean;
  isTop: boolean;
  zIndex: number;
  controlRef?: RefObject<HTMLElement | null>;
  context: FloatingContext;
  setFloating: (node: HTMLElement | null) => void;
  dismiss: (event: Event, reason: MenuLayerCloseReason) => void;
}
const MenuLayerContext = createContext<MenuLayerState | null>(null);
export const useParentMenuLayer = () => useContext(MenuLayerContext);

let scrollLocks = 0;
let scrollStyles: {
  bodyOverflow: string;
  htmlOverflow: string;
  bodyPadding: string;
  htmlPadding: string;
} | null = null;
export function useMenuScrollLock(open: boolean) {
  useLayoutEffect(() => {
    if (!open) return;
    if (scrollLocks++ === 0) {
      scrollStyles = {
        bodyOverflow: document.body.style.overflow,
        htmlOverflow: document.documentElement.style.overflow,
        bodyPadding: document.body.style.paddingRight,
        htmlPadding: document.documentElement.style.paddingRight,
      };
      const width = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      if (width > 0) {
        document.body.style.paddingRight = `${width}px`;
        document.documentElement.style.paddingRight = `${width}px`;
      }
    }
    return () => {
      if (--scrollLocks === 0 && scrollStyles) {
        document.body.style.overflow = scrollStyles.bodyOverflow;
        document.documentElement.style.overflow = scrollStyles.htmlOverflow;
        document.body.style.paddingRight = scrollStyles.bodyPadding;
        document.documentElement.style.paddingRight = scrollStyles.htmlPadding;
        scrollStyles = null;
      }
    };
  }, [open]);
}

export function useMenuLayer({
  open: requestedOpen,
  onDismiss,
  controlRef,
  baseZIndex = 1300,
  lockScroll = true,
  returnFocus = true,
}: {
  open: boolean;
  onDismiss: (event: Event, reason: MenuLayerCloseReason) => void;
  controlRef?: RefObject<HTMLElement | null>;
  baseZIndex?: number;
  lockScroll?: boolean;
  returnFocus?: boolean;
}): MenuLayerState {
  const parent = useParentMenuLayer();
  const open = requestedOpen && (parent?.open ?? true);
  useMenuScrollLock(open && lockScroll);
  const id = useRef(Symbol("menu-layer")).current;
  const zIndex = Math.max(baseZIndex, (parent?.zIndex ?? 0) + 2);
  const stack = useSyncExternalStore(subscribe, snapshot, snapshot);
  const top = [...stack].sort((a, b) => a.zIndex - b.zIndex).at(-1);
  const isTop = open && top?.id === id;
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  useLayoutEffect(() => {
    if (requestedOpen && parent && !parent.open)
      dismissRef.current(new Event("ancestorClose"), "backdropClick");
  }, [requestedOpen, parent?.open]);
  const floating = useFloating({ open });
  const surfaceRef = floating.refs.floating;
  const roots = () =>
    [controlRef?.current, surfaceRef.current].filter(
      (node): node is HTMLElement => Boolean(node),
    );
  const contains = (node: EventTarget | null) =>
    node instanceof Node && roots().some((root) => root.contains(node));
  const focusables = () =>
    roots()
      .flatMap((root) => [
        ...root.querySelectorAll<HTMLElement>(
          "button, input, select, textarea, a[href], [tabindex]",
        ),
      ])
      .filter(
        (node, index, all) =>
          all.indexOf(node) === index &&
          node.tabIndex >= 0 &&
          !node.matches(":disabled, [hidden]") &&
          !node.closest("[inert]") &&
          getComputedStyle(node).display !== "none" &&
          getComputedStyle(node).visibility !== "hidden",
      );
  const focusInside = () =>
    (focusables()[0] ?? surfaceRef.current)?.focus({ preventScroll: true });

  useLayoutEffect(() => {
    if (!open) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    entries = [...entries, { id, parentId: parent?.id, zIndex }];
    publish();
    return () => {
      const wasTop =
        [...entries].sort((a, b) => a.zIndex - b.zIndex).at(-1)?.id === id;
      entries = entries.filter((entry) => entry.id !== id);
      publish();
      const closingSurface = surfaceRef.current;
      const closingControl = controlRef?.current;
      queueMicrotask(() => {
        const active = document.activeElement;
        if (
          active instanceof HTMLElement &&
          active !== document.body &&
          active !== previousFocus &&
          active.isConnected &&
          !closingSurface?.contains(active) &&
          !closingControl?.contains(active)
        )
          return;
        const currentTop = [...entries]
          .sort((a, b) => a.zIndex - b.zIndex)
          .at(-1);
        if (
          returnFocus &&
          wasTop &&
          (!currentTop || currentTop.id === parent?.id) &&
          previousFocus?.isConnected &&
          !previousFocus.closest("[inert]")
        ) {
          previousFocus.focus({ preventScroll: true });
        }
      });
    };
  }, [open, id, parent?.id, zIndex, returnFocus]);

  useLayoutEffect(() => {
    if (!isTop) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        dismissRef.current(event, "escapeKeyDown");
      } else if (event.key === "Tab") {
        event.preventDefault();
        event.stopImmediatePropagation();
        const nodes = focusables();
        const index = nodes.indexOf(document.activeElement as HTMLElement);
        const next = event.shiftKey
          ? index <= 0
            ? nodes.length - 1
            : index - 1
          : (index + 1) % nodes.length;
        (nodes[next] ?? surfaceRef.current)?.focus({ preventScroll: true });
      }
    };
    const focusin = (event: FocusEvent) => {
      if (!contains(event.target)) focusInside();
    };
    const wheel = (event: WheelEvent) => {
      if (!contains(event.target)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    document.addEventListener("wheel", wheel, {
      capture: true,
      passive: false,
    });
    document.addEventListener("keydown", keydown, true);
    document.addEventListener("focusin", focusin, true);
    return () => {
      document.removeEventListener("wheel", wheel, true);
      document.removeEventListener("keydown", keydown, true);
      document.removeEventListener("focusin", focusin, true);
    };
  });

  return {
    id,
    parent,
    open,
    isTop,
    zIndex,
    controlRef,
    context: floating.context,
    setFloating: floating.refs.setFloating,
    dismiss: (event: Event, reason: MenuLayerCloseReason) => {
      if (isTop) dismissRef.current(event, reason);
    },
  };
}

export function MenuLayerProvider({
  layer,
  children,
  enabled = true,
}: {
  layer: MenuLayerState;
  children: ReactNode;
  enabled?: boolean;
}) {
  return (
    <MenuLayerContext.Provider value={enabled ? layer : layer.parent}>
      {children}
    </MenuLayerContext.Provider>
  );
}

export function MenuLayerFocus({
  layer,
  children,
}: {
  layer: MenuLayerState;
  children: ReactElement;
}) {
  const initialFocus = useRef<HTMLElement | null>(null);
  initialFocus.current =
    layer.controlRef?.current?.querySelector<HTMLElement>(
      'input, [tabindex="0"]',
    ) ?? null;
  return (
    <FloatingFocusManager
      context={layer.context}
      disabled={!layer.isTop}
      modal
      initialFocus={initialFocus.current ? initialFocus : 0}
      returnFocus={false}
      closeOnFocusOut={false}
      getInsideElements={() =>
        layer.controlRef?.current ? [layer.controlRef.current] : []
      }
    >
      {children}
    </FloatingFocusManager>
  );
}

/** Four panes leave only the owning combobox control exposed below its menu. */
export function MenuLayerBackdrop({ layer }: { layer: MenuLayerState }) {
  const [hole, setHole] = useState<DOMRect | null>(null);
  useLayoutEffect(() => {
    const control = layer.controlRef?.current;
    if (!layer.open || !control) {
      setHole(null);
      return;
    }
    const measure = () => setHole(control.getBoundingClientRect());
    measure();
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(measure);
    observer?.observe(control);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [layer.open, layer.controlRef]);
  if (!layer.open) return null;
  const styles = hole
    ? [
        { top: 0, left: 0, right: 0, height: Math.max(0, hole.top) },
        { top: Math.max(0, hole.bottom), left: 0, right: 0, bottom: 0 },
        {
          top: Math.max(0, hole.top),
          left: 0,
          width: Math.max(0, hole.left),
          height: hole.height,
        },
        {
          top: Math.max(0, hole.top),
          left: Math.max(0, hole.right),
          right: 0,
          height: hole.height,
        },
      ]
    : [{ inset: 0 }];
  return (
    <FloatingPortal>
      {styles.map((style, index) => (
        <div
          key={index}
          data-testid="menu-layer-backdrop"
          aria-hidden="true"
          style={{
            position: "fixed",
            ...style,
            zIndex: layer.zIndex - 1,
            touchAction: "none",
          }}
          onPointerDown={(event) => {
            event.preventDefault();
            event.stopPropagation();
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }}
          onPointerUp={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            layer.dismiss(event.nativeEvent, "backdropClick");
          }}
          onContextMenu={(event) => {
            event.preventDefault();
            event.stopPropagation();
            layer.dismiss(event.nativeEvent, "backdropClick");
          }}
          onWheel={(event) => event.stopPropagation()}
        />
      ))}
    </FloatingPortal>
  );
}
