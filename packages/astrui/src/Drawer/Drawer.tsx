import {
  useMemo,
  type ComponentPropsWithoutRef,
  type CSSProperties,
} from "react";
import {
  DrawerContext,
  defaultDrawerState,
  type DrawerState,
} from "./DrawerContext.js";
import { cn } from "../internal/cn.js";

export type DrawerProps = ComponentPropsWithoutRef<"div"> &
  Partial<DrawerState> & {
    as?: "div" | "aside";
    expandedWidth?: CSSProperties["width"];
    retractedWidth?: CSSProperties["width"];
  };

export function Drawer({
  as: Element = "div",
  side = defaultDrawerState.side,
  mode = defaultDrawerState.mode,
  expanded = defaultDrawerState.expanded,
  hidden = defaultDrawerState.hidden,
  expandedWidth,
  retractedWidth,
  className,
  style,
  children,
  ...props
}: DrawerProps) {
  const state = useMemo(
    () => ({ side, mode, expanded, hidden }),
    [side, mode, expanded, hidden],
  );
  const width = expanded ? expandedWidth : retractedWidth;
  return (
    <DrawerContext.Provider value={state}>
      <Element
        {...props}
        hidden={hidden}
        data-side={side}
        data-mode={mode}
        data-expanded={expanded}
        className={cn(
          "max-w-full bg-surface-default py-2 text-txt",
          expanded ? "w-[250px]" : "w-[48px]",
          mode === "overlay"
            ? [
                "absolute inset-y-0 z-10",
                side === "left" ? "left-0" : "right-0",
              ]
            : [
                "h-full shrink-0",
                side === "left"
                  ? "order-first rtl:order-last"
                  : "order-last rtl:order-first",
              ],
          className,
        )}
        style={{ width, ...style, ...(hidden && { display: "none" }) }}
      >
        {children}
      </Element>
    </DrawerContext.Provider>
  );
}
