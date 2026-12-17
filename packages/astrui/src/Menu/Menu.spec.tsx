import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Menu } from "./Menu.js";

describe("Menu positioning", () => {
  it("keeps the configured transform origin and scrolls oversized fixed menus", async () => {
    const anchor = document.createElement("button");
    document.body.append(anchor);
    const close = vi.fn();
    try {
      const { rerender } = render(<Menu open anchorEl={() => anchor}
        anchorOrigin={{ horizontal: "right", vertical: "top" }} transformOrigin={{ horizontal: 8, vertical: 4 }}
        viewportPadding={16} disableAutoFocusItem={false} disableScrollLock keepMounted
        listClassName="command-list" listStyle={{ padding: "8px" }} onClose={close} aria-label="Commands">
        <button>Open file</button>
      </Menu>);
      const menu = screen.getByRole("menu", { name: "Commands" });
      expect(menu).toHaveAttribute("tabindex", "0");
      expect(menu).toHaveStyle({ position: "fixed", transformOrigin: "8px 4px" });
      expect(screen.getByRole("button", { name: "Open file" }).parentElement).toHaveClass("command-list");
      await waitFor(() => expect(menu.style.overflowY).toBe("auto"));
      fireEvent.keyDown(menu, { key: "Escape" });
      expect(close).toHaveBeenCalledWith(expect.any(Event), "escapeKeyDown");
      rerender(<Menu open={false} anchorEl={null} keepMounted aria-label="Commands"><button>Open file</button></Menu>);
      expect(menu).toHaveAttribute("data-state", "closed");
      expect(menu).toHaveClass("pointer-events-none");
    } finally {
      anchor.remove();
    }
  });

  it.each([
    [{ horizontal: "left", vertical: "center" }, { horizontal: "right", vertical: "center" }],
    [{ horizontal: "right", vertical: "center" }, { horizontal: "left", vertical: "center" }],
    [{ horizontal: "center", vertical: "bottom" }, { horizontal: "center", vertical: "top" }],
    [{ horizontal: 12, vertical: 6 }, { horizontal: 4, vertical: 2 }],
    [{ horizontal: "right", vertical: "bottom" }, { horizontal: "right", vertical: "top" }],
  ] as const)("renders a positioned menu for %j and %j", async (anchorOrigin, transformOrigin) => {
    const anchor = document.createElement("button");
    document.body.append(anchor);
    try {
      render(<Menu open anchorEl={anchor} anchorOrigin={anchorOrigin} transformOrigin={transformOrigin}>Action</Menu>);
      const menu = screen.getByRole("menu");
      await waitFor(() => expect(menu.style.transform).toContain("translate"));
      expect(menu).toHaveTextContent("Action");
    } finally {
      anchor.remove();
    }
  });

  it("waits for an anchor and does not keep an unconfigured menu mounted", () => {
    const { rerender } = render(<Menu open anchorEl={null}>Hidden until anchored</Menu>);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    rerender(<Menu open={false}>Closed</Menu>);
    expect(screen.queryByText("Closed")).not.toBeInTheDocument();
  });
});

it("fires a supplied transition-end callback for the rendered menu", () => {
  const anchor = document.createElement("button");
  document.body.append(anchor);
  const onTransitionEnd = vi.fn();
  try {
    render(<Menu open anchorEl={anchor} onTransitionEnd={onTransitionEnd}>Action</Menu>);
    fireEvent.transitionEnd(screen.getByRole("menu"));
    expect(onTransitionEnd).toHaveBeenCalledOnce();
  } finally {
    anchor.remove();
  }
});
