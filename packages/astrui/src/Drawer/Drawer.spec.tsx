import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it } from "vitest";
import { createDrawerStore, Drawer, useDrawer } from "./index.js";

function DrawerContent() {
  const { expanded, hidden } = useDrawer();
  const [count, setCount] = useState(0);

  return (
    <button
      aria-label="Documents"
      data-hidden={hidden}
      onClick={() => setCount(count + 1)}
    >
      {expanded ? "Documents" : "D"} {count}
    </button>
  );
}

describe("Drawer", () => {
  it("updates its descendant context and keeps content mounted when hidden", () => {
    const { rerender } = render(
      <Drawer as="aside" aria-label="Navigation" expandedWidth={280}>
        <DrawerContent />
      </Drawer>,
    );

    const drawer = screen.getByRole("complementary", { name: "Navigation" });
    const button = screen.getByRole("button", { name: "Documents" });
    expect(drawer).toHaveStyle({ width: "280px" });
    fireEvent.click(button);
    expect(button).toHaveTextContent("Documents 1");

    rerender(
      <Drawer
        as="aside"
        aria-label="Navigation"
        side="right"
        mode="overlay"
        expanded={false}
        retractedWidth={56}
        hidden
      >
        <DrawerContent />
      </Drawer>,
    );

    expect(drawer).toHaveAttribute("data-side", "right");
    expect(drawer).toHaveAttribute("data-mode", "overlay");
    expect(drawer).toHaveAttribute("hidden");
    expect(drawer).not.toBeVisible();
    expect(button).toHaveAttribute("data-hidden", "true");
    expect(screen.queryByRole("button", { name: "Documents" })).toBeNull();

    rerender(
      <Drawer
        as="aside"
        aria-label="Navigation"
        side="right"
        mode="overlay"
        expanded={false}
        retractedWidth={56}
      >
        <DrawerContent />
      </Drawer>,
    );

    expect(drawer).toBeVisible();
    expect(drawer).toHaveStyle({ width: "56px" });
    expect(screen.getByRole("button", { name: "Documents" })).toHaveTextContent(
      "D 1",
    );
  });
});

describe("createDrawerStore", () => {
  beforeEach(() => localStorage.clear());

  it("restores three independent drawers and keeps a hidden drawer's width preference", () => {
    const navigation = createDrawerStore("test:navigation");
    const details = createDrawerStore("test:details", { side: "right" });
    const tools = createDrawerStore("test:tools", {
      side: "right",
      mode: "overlay",
      expanded: false,
    });

    navigation.getState().setDrawer({ expanded: false });
    details.getState().setDrawer({ expanded: false });
    details.getState().setDrawer({ hidden: true });
    tools.getState().setDrawer({ expanded: true });

    const restoredNavigation = createDrawerStore("test:navigation");
    const restoredDetails = createDrawerStore("test:details");
    const restoredTools = createDrawerStore("test:tools");

    expect(restoredNavigation.getState().drawer).toEqual({
      side: "left",
      mode: "inline",
      expanded: false,
      hidden: false,
    });
    expect(restoredDetails.getState().drawer).toEqual({
      side: "right",
      mode: "inline",
      expanded: false,
      hidden: true,
    });
    expect(restoredTools.getState().drawer).toEqual({
      side: "right",
      mode: "overlay",
      expanded: true,
      hidden: false,
    });

    restoredDetails.getState().setDrawer({ hidden: false });
    expect(restoredDetails.getState().drawer.expanded).toBe(false);
    restoredNavigation.getState().resetDrawer();
    expect(createDrawerStore("test:navigation").getState().drawer).toEqual({
      side: "left",
      mode: "inline",
      expanded: true,
      hidden: false,
    });
    expect(createDrawerStore("test:details").getState().drawer.expanded).toBe(
      false,
    );
    expect(createDrawerStore("test:tools").getState().drawer.mode).toBe(
      "overlay",
    );
  });

  it("fills missing or invalid saved values from the initial state", () => {
    localStorage.setItem(
      "test:navigation",
      JSON.stringify({ state: { side: "top", expanded: false }, version: 0 }),
    );

    const navigation = createDrawerStore("test:navigation", {
      side: "right",
      mode: "overlay",
    });
    expect(navigation.getState().drawer).toEqual({
      side: "right",
      mode: "overlay",
      expanded: false,
      hidden: false,
    });
  });
});

it("keeps a left overlay aligned and rejects consumers without a drawer", () => {
  expect(() => renderHook(useDrawer)).toThrow("within a Drawer");
  const { rerender } = render(<Drawer mode="overlay" side="left" data-testid="drawer">Tools</Drawer>);
  const drawer = screen.getByTestId("drawer");
  expect(drawer).toHaveClass("left-0");
  rerender(<Drawer mode="overlay" side="left" expanded={false} data-testid="drawer">Tools</Drawer>);
  expect(drawer).toHaveClass("w-[48px]");
  rerender(<Drawer side="right" data-testid="drawer">Tools</Drawer>);
  expect(drawer).toHaveClass("order-last");
});
