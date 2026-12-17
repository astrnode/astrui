import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FloatingToolbar, type FloatingToolbarItem } from "./FloatingToolbar.js";

const items: FloatingToolbarItem[] = [
  { id: "bold", section: "format", content: <button data-toolbar-autofocus>Bold</button> },
  { id: "italic", section: "format", content: <button data-toolbar-autofocus>Italic</button> },
  { id: "link", section: "insert", content: <button data-toolbar-autofocus>Link</button> },
  { id: "image", section: "media", content: <button>Image</button> },
];

const originalScroll = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollIntoView");

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  if (originalScroll) Object.defineProperty(HTMLElement.prototype, "scrollIntoView", originalScroll);
  else Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
});

function mockLayout(width: number) {
  let laneWidth = width;
  let observerCallback: ResizeObserverCallback | undefined;
  const observe = vi.fn();
  const disconnect = vi.fn();
  const scrollIntoView = vi.fn();
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: scrollIntoView });
  vi.stubGlobal("CSS", { ...globalThis.CSS, escape: (value: string) => value });
  vi.stubGlobal("ResizeObserver", class {
    disconnect = disconnect;
    constructor(private callback: ResizeObserverCallback) {}
    observe(element: Element) {
      observe(element);
      if (element.getAttribute("data-testid")?.endsWith("-lane")) {
        observerCallback = this.callback;
      }
    }
  });
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(400);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    if (this.dataset.testid?.endsWith("-lane")) return new DOMRect(10, 0, laneWidth, 30);
    if (this.hasAttribute("data-toolbar-item")) return new DOMRect(0, 0, 40, 30);
    if (this.hasAttribute("data-toolbar-divider")) return new DOMRect(0, 0, 8, 30);
    if (this.hasAttribute("data-toolbar-trailing")) return new DOMRect(0, 0, 30, 30);
    if (this.dataset.testid?.endsWith("-more")) return new DOMRect(0, 0, 24, 30);
    return new DOMRect();
  });
  return {
    observe, disconnect, scrollIntoView,
    resize(nextWidth: number) {
      laneWidth = nextWidth;
      act(() => observerCallback?.([], {} as ResizeObserver));
    },
    resizeWindow(nextWidth: number) {
      laneWidth = nextWidth;
      fireEvent(window, new Event("resize"));
    },
  };
}

describe("FloatingToolbar", () => {
  it("keeps groups together visually and focuses the requested visible item", () => {
    const layout = mockLayout(260);
    const { rerender, unmount } = render(
      <FloatingToolbar ariaLabel="Editor tools" items={items} trailingContent={<button>Mode</button>} sticky requestedItemId="italic" />,
    );
    const toolbar = screen.getByRole("toolbar", { name: "Editor tools" });
    expect(toolbar.parentElement).toHaveClass("sticky");
    expect(within(toolbar).getByRole("button", { name: "Italic" })).toHaveFocus();
    expect(within(toolbar).getByRole("button", { name: "Mode" })).toBeInTheDocument();
    expect(toolbar.querySelectorAll("[data-toolbar-divider]")).toHaveLength(3);
    expect(screen.queryByRole("button", { name: "More tools" })).not.toBeInTheDocument();
    expect(layout.observe).toHaveBeenCalledTimes(2);
    expect(layout.scrollIntoView).toHaveBeenCalled();
    rerender(<FloatingToolbar ariaLabel="Editor tools" items={items} requestedItemId="missing" horizontalOffset={6} />);
    expect(toolbar).toHaveStyle({ transform: "translateX(6px)" });
    unmount();
    expect(layout.disconnect).toHaveBeenCalledOnce();
  });

  it("moves clipped controls into the overflow and puts them back after a resize", async () => {
    const layout = mockLayout(126);
    const { rerender } = render(
      <FloatingToolbar ariaLabel="Editor" items={items} moreLabel="Overflow tools" requestedItemId="link" testId="formatting" />,
    );
    const overflow = await screen.findByRole("dialog", { name: "Overflow tools" });
    const link = within(overflow).getByRole("button", { name: "Link" });
    await waitFor(() => expect(link).toHaveFocus());
    expect(link.closest("[data-toolbar-item]")).toHaveAttribute("data-toolbar-location", "overflow");
    expect(within(screen.getByRole("toolbar")).getByRole("button", { name: "Bold" })).toBeInTheDocument();
    const more = screen.getByRole("button", { name: "Overflow tools" });
    fireEvent.click(more);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(more);
    expect(screen.getByRole("dialog", { name: "Overflow tools" })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("dialog", { name: "Overflow tools" }), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    layout.resize(300);
    expect(within(screen.getByRole("toolbar")).getByRole("button", { name: "Link" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Overflow tools" })).not.toBeInTheDocument();
    layout.resizeWindow(60);
    expect(screen.getByRole("button", { name: "Overflow tools" })).toBeInTheDocument();
    rerender(<FloatingToolbar ariaLabel="Editor" items={items} hidden testId="formatting" />);
    expect(screen.getByTestId("formatting-lane")).toHaveAttribute("inert");
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
  });

  it("handles a zero-width lane and an empty toolbar", () => {
    mockLayout(0);
    vi.stubGlobal("ResizeObserver", undefined);
    const { rerender } = render(<FloatingToolbar ariaLabel="Editor" items={[]} />);
    expect(screen.getByRole("toolbar")).not.toHaveTextContent("More tools");
    expect(screen.getByRole("toolbar")).toHaveAttribute("data-toolbar-measuring", "true");
    rerender(<FloatingToolbar ariaLabel="Editor" items={items} layoutKey="new-layout" />);
    expect(screen.getByRole("toolbar")).toHaveAttribute("data-toolbar-measuring", "true");
  });
});

it("handles an empty measured lane and a queued observer callback after unmount", () => {
  const layout = mockLayout(240);
  const { unmount } = render(<FloatingToolbar ariaLabel="Pruned tools" items={[]} />);
  layout.resize(240);
  expect(screen.queryByRole("button", { name: "More tools" })).not.toBeInTheDocument();
  unmount();
  layout.resize(240);
  expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
});
