import { fireEvent, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MenuLayerBackdrop, MenuLayerFocus, MenuLayerProvider, useMenuLayer } from "./MenuLayer.js";

function ControlledLayer({ onDismiss, empty = false, exposeControl = true }: {
  onDismiss: () => void;
  empty?: boolean;
  exposeControl?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const control = useRef<HTMLDivElement>(null);
  const layer = useMenuLayer({ open, controlRef: exposeControl ? control : undefined, onDismiss });
  return <>
    <button onClick={() => setOpen(true)}>Open search</button>
    <div ref={control} data-testid="control"><input aria-label="Search query" /></div>
    <MenuLayerProvider layer={layer}>
      <MenuLayerBackdrop layer={layer} />
      {open && <MenuLayerFocus layer={layer}>
        <div role="dialog" aria-label="Suggestions" tabIndex={-1} ref={layer.setFloating}>
          {!empty && <button>Result</button>}
          <button disabled>Disabled</button>
        </div>
      </MenuLayerFocus>}
    </MenuLayerProvider>
  </>;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("menu layer with an exposed input", () => {
  it("measures the cutout and blocks outside wheel events while preserving input focus", () => {
    const onDismiss = vi.fn();
    const disconnect = vi.fn();
    const observe = vi.fn();
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(window.innerWidth - 18);
    vi.stubGlobal("ResizeObserver", class { observe = observe; disconnect = disconnect; });
    const { unmount } = render(<ControlledLayer onDismiss={onDismiss} />);
    const area = screen.getByTestId("control");
    vi.spyOn(area, "getBoundingClientRect").mockReturnValue(new DOMRect(20, 30, 180, 36));
    fireEvent.click(screen.getByRole("button", { name: "Open search" }));
    const panes = screen.getAllByTestId("menu-layer-backdrop");
    expect(panes).toHaveLength(4);
    expect(panes[0]).toHaveStyle({ height: "30px" });
    expect(panes[2]).toHaveStyle({ width: "20px", height: "36px" });
    expect(document.body.style.paddingRight).toBe("18px");
    expect(observe).toHaveBeenCalledWith(area);
    const input = screen.getByRole("textbox", { name: "Search query" });
    fireEvent.focusIn(document.body);
    expect(input).toHaveFocus();
    const outside = new WheelEvent("wheel", { bubbles: true, cancelable: true });
    fireEvent(panes[0], outside);
    expect(outside.defaultPrevented).toBe(true);
    const inside = new WheelEvent("wheel", { bubbles: true, cancelable: true });
    fireEvent(input, inside);
    expect(inside.defaultPrevented).toBe(false);
    fireEvent.keyDown(input, { key: "Tab" });
    expect(screen.getByRole("button", { name: "Result" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Tab", shiftKey: true });
    expect(input).toHaveFocus();
    unmount();
    expect(disconnect).toHaveBeenCalled();
    expect(document.body.style.paddingRight).toBe("");
  });

  it("traps focus on the surface when there are no enabled controls", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    render(<ControlledLayer onDismiss={vi.fn()} empty exposeControl={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Open search" }));
    const dialog = screen.getByRole("dialog", { name: "Suggestions" });
    fireEvent.focusIn(document.body);
    expect(dialog).toHaveFocus();
    fireEvent.keyDown(dialog, { key: "Tab" });
    expect(dialog).toHaveFocus();
  });
});

it("leaves padding alone without a scrollbar and measures the control without ResizeObserver", () => {
  vi.stubGlobal("ResizeObserver", undefined);
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(window.innerWidth);
  const { unmount } = render(<ControlledLayer onDismiss={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: "Open search" }));
  expect(screen.getAllByTestId("menu-layer-backdrop")).toHaveLength(4);
  expect(document.body.style.paddingRight).toBe("");
  unmount();
  expect(document.body.style.overflow).toBe("");
});
